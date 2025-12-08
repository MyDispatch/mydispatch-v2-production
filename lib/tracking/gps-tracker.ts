/**
 * MYDISPATCH GPS LIVE TRACKING SYSTEM
 *
 * Echtzeit-Standortverfolgung für Fahrzeuge und Fahrer
 * - Automatische GPS-Updates alle 10 Sekunden
 * - Realtime via Supabase Broadcast
 * - Batterieschonender Modus
 * - Offline-Pufferung
 */

import { createClient } from '@/lib/supabase/client'

// =============================================================================
// TYPEN
// =============================================================================

export interface GpsPosition {
  lat: number
  lng: number
  accuracy: number
  speed?: number | null
  heading?: number | null
  altitude?: number | null
  timestamp: number
}

export interface DriverLocation {
  driverId: string
  vehicleId?: string
  position: GpsPosition
  status: 'active' | 'idle' | 'offline'
  batteryLevel?: number
  isCharging?: boolean
  lastUpdate: string
}

export interface TrackingConfig {
  updateInterval: number      // ms zwischen Updates
  highAccuracy: boolean       // GPS High Accuracy Modus
  maxAge: number             // Max Alter der Position in ms
  timeout: number            // Timeout für Position in ms
  distanceFilter: number     // Mindestdistanz für Update in Metern
  batteryOptimized: boolean  // Batterieschonender Modus
}

// Alias für Rückwärtskompatibilität mit v0-header-component
export type GpsTrackerOptions = Partial<TrackingConfig>

// =============================================================================
// KONFIGURATION
// =============================================================================

export const DEFAULT_TRACKING_CONFIG: TrackingConfig = {
  updateInterval: 10000,      // 10 Sekunden
  highAccuracy: true,
  maxAge: 30000,              // 30 Sekunden
  timeout: 15000,             // 15 Sekunden
  distanceFilter: 10,         // 10 Meter
  batteryOptimized: false
}

export const BATTERY_OPTIMIZED_CONFIG: TrackingConfig = {
  updateInterval: 30000,      // 30 Sekunden
  highAccuracy: false,
  maxAge: 60000,              // 1 Minute
  timeout: 30000,             // 30 Sekunden
  distanceFilter: 50,         // 50 Meter
  batteryOptimized: true
}

// =============================================================================
// GPS TRACKER KLASSE
// =============================================================================

export class GpsTracker {
  private supabase = createClient()
  private watchId: number | null = null
  private lastPosition: GpsPosition | null = null
  private offlineBuffer: GpsPosition[] = []
  private config: TrackingConfig
  private driverId: string
  private vehicleId?: string
  private companyId: string
  private channel: ReturnType<typeof this.supabase.channel> | null = null
  private updateTimer: NodeJS.Timeout | null = null
  private isOnline: boolean = navigator.onLine

  constructor(
    driverId: string,
    companyId: string,
    vehicleId?: string,
    config: Partial<TrackingConfig> = {}
  ) {
    this.driverId = driverId
    this.companyId = companyId
    this.vehicleId = vehicleId
    this.config = { ...DEFAULT_TRACKING_CONFIG, ...config }

    // Online/Offline Listener
    window.addEventListener('online', this.handleOnline.bind(this))
    window.addEventListener('offline', this.handleOffline.bind(this))
  }

  // Tracking starten
  async start(): Promise<boolean> {
    if (!('geolocation' in navigator)) {
      console.error('Geolocation nicht verfügbar')
      return false
    }

    // Permission prüfen
    try {
      const permission = await navigator.permissions.query({ name: 'geolocation' })
      if (permission.state === 'denied') {
        console.error('Geolocation-Berechtigung verweigert')
        return false
      }
    } catch {
      // Fallback: Einfach versuchen
    }

    // Realtime Channel
    this.channel = this.supabase.channel(`tracking:${this.companyId}`)
    await this.channel.subscribe()

    // Initiale Position
    await this.getCurrentPosition()

    // Watch Position
    this.watchId = navigator.geolocation.watchPosition(
      this.handlePositionUpdate.bind(this),
      this.handlePositionError.bind(this),
      {
        enableHighAccuracy: this.config.highAccuracy,
        maximumAge: this.config.maxAge,
        timeout: this.config.timeout
      }
    )

    // Regelmäßige Updates
    this.startUpdateTimer()

    return true
  }

  // Tracking stoppen
  stop(): void {
    if (this.watchId !== null) {
      navigator.geolocation.clearWatch(this.watchId)
      this.watchId = null
    }

    if (this.channel) {
      this.supabase.removeChannel(this.channel)
      this.channel = null
    }

    if (this.updateTimer) {
      clearInterval(this.updateTimer)
      this.updateTimer = null
    }

    // Offline-Daten synchronisieren
    this.syncOfflineBuffer()
  }

  // Aktuelle Position abrufen
  private getCurrentPosition(): Promise<GpsPosition | null> {
    return new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const gpsPos = this.convertPosition(pos)
          this.lastPosition = gpsPos
          resolve(gpsPos)
        },
        () => resolve(null),
        {
          enableHighAccuracy: this.config.highAccuracy,
          maximumAge: this.config.maxAge,
          timeout: this.config.timeout
        }
      )
    })
  }

  // Position Update Handler
  private async handlePositionUpdate(position: GeolocationPosition): Promise<void> {
    const newPos = this.convertPosition(position)

    // Distanz-Filter
    if (this.lastPosition && this.config.distanceFilter > 0) {
      const distance = this.calculateDistance(this.lastPosition, newPos)
      if (distance < this.config.distanceFilter) {
        return
      }
    }

    this.lastPosition = newPos

    if (this.isOnline) {
      await this.broadcastPosition(newPos)
      await this.savePosition(newPos)
    } else {
      this.offlineBuffer.push(newPos)
    }
  }

  // Position Fehler Handler
  private handlePositionError(error: GeolocationPositionError): void {
    console.warn('GPS Fehler:', error.message)
  }

  // Position an andere Clients senden
  private async broadcastPosition(position: GpsPosition): Promise<void> {
    if (!this.channel) return

    await this.channel.send({
      type: 'broadcast',
      event: 'driver_location',
      payload: {
        driverId: this.driverId,
        vehicleId: this.vehicleId,
        position,
        status: 'active',
        lastUpdate: new Date().toISOString()
      } as DriverLocation
    })
  }

  // Position in Datenbank speichern
  private async savePosition(position: GpsPosition): Promise<void> {
    try {
      await this.supabase.rpc('update_driver_location', {
        p_driver_id: this.driverId,
        p_lat: position.lat,
        p_lng: position.lng,
        p_accuracy: position.accuracy,
        p_speed: position.speed,
        p_heading: position.heading
      })
    } catch (error) {
      console.error('Fehler beim Speichern der Position:', error)
      this.offlineBuffer.push(position)
    }
  }

  // Update Timer starten
  private startUpdateTimer(): void {
    this.updateTimer = setInterval(async () => {
      if (this.lastPosition && this.isOnline) {
        await this.broadcastPosition(this.lastPosition)
      }
    }, this.config.updateInterval)
  }

  // Online Handler
  private async handleOnline(): Promise<void> {
    this.isOnline = true
    await this.syncOfflineBuffer()
  }

  // Offline Handler
  private handleOffline(): void {
    this.isOnline = false
  }

  // Offline-Buffer synchronisieren
  private async syncOfflineBuffer(): Promise<void> {
    if (this.offlineBuffer.length === 0) return

    const positions = [...this.offlineBuffer]
    this.offlineBuffer = []

    for (const pos of positions) {
      await this.savePosition(pos)
    }
  }

  // GeolocationPosition zu GpsPosition konvertieren
  private convertPosition(pos: GeolocationPosition): GpsPosition {
    return {
      lat: pos.coords.latitude,
      lng: pos.coords.longitude,
      accuracy: pos.coords.accuracy,
      speed: pos.coords.speed,
      heading: pos.coords.heading,
      altitude: pos.coords.altitude,
      timestamp: pos.timestamp
    }
  }

  // Distanz zwischen zwei Punkten berechnen (Haversine)
  private calculateDistance(pos1: GpsPosition, pos2: GpsPosition): number {
    const R = 6371e3 // Erdradius in Metern
    const φ1 = (pos1.lat * Math.PI) / 180
    const φ2 = (pos2.lat * Math.PI) / 180
    const Δφ = ((pos2.lat - pos1.lat) * Math.PI) / 180
    const Δλ = ((pos2.lng - pos1.lng) * Math.PI) / 180

    const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
              Math.cos(φ1) * Math.cos(φ2) *
              Math.sin(Δλ / 2) * Math.sin(Δλ / 2)
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))

    return R * c
  }

  // Letzte bekannte Position
  getLastPosition(): GpsPosition | null {
    return this.lastPosition
  }

  // Konfiguration ändern
  setConfig(config: Partial<TrackingConfig>): void {
    this.config = { ...this.config, ...config }

    // Neu starten wenn aktiv
    if (this.watchId !== null) {
      this.stop()
      this.start()
    }
  }

  // Batterieschonenden Modus aktivieren
  enableBatteryOptimization(): void {
    this.setConfig(BATTERY_OPTIMIZED_CONFIG)
  }

  // Normalen Modus aktivieren
  disableBatteryOptimization(): void {
    this.setConfig(DEFAULT_TRACKING_CONFIG)
  }
}

// =============================================================================
// FLEET TRACKER (Empfänger für Dashboard)
// =============================================================================

export class FleetTracker {
  private supabase = createClient()
  private channel: ReturnType<typeof this.supabase.channel> | null = null
  private locations: Map<string, DriverLocation> = new Map()
  private onUpdate: ((locations: DriverLocation[]) => void) | null = null
  private companyId: string

  constructor(companyId: string) {
    this.companyId = companyId
  }

  // Tracking starten
  async start(onUpdate: (locations: DriverLocation[]) => void): Promise<void> {
    this.onUpdate = onUpdate

    // Initiale Positionen laden
    await this.loadInitialLocations()

    // Realtime Channel
    this.channel = this.supabase.channel(`tracking:${this.companyId}`)

    this.channel.on('broadcast', { event: 'driver_location' }, (payload: { payload: DriverLocation }) => {
      const location = payload.payload as DriverLocation
      this.locations.set(location.driverId, location)
      this.notifyUpdate()
    })

    await this.channel.subscribe()
  }

  // Tracking stoppen
  stop(): void {
    if (this.channel) {
      this.supabase.removeChannel(this.channel)
      this.channel = null
    }
  }

  // Initiale Positionen laden
  private async loadInitialLocations(): Promise<void> {
    const { data } = await this.supabase
      .from('driver_locations')
      .select('*')
      .eq('company_id', this.companyId)
      .gte('last_update', new Date(Date.now() - 5 * 60 * 1000).toISOString())

    if (data) {
      for (const loc of data) {
        this.locations.set(loc.driver_id, {
          driverId: loc.driver_id,
          vehicleId: loc.vehicle_id,
          position: {
            lat: loc.lat,
            lng: loc.lng,
            accuracy: loc.accuracy,
            speed: loc.speed,
            heading: loc.heading,
            altitude: null,
            timestamp: new Date(loc.last_update).getTime()
          },
          status: loc.status,
          lastUpdate: loc.last_update
        })
      }
      this.notifyUpdate()
    }
  }

  // Update Callback aufrufen
  private notifyUpdate(): void {
    if (this.onUpdate) {
      this.onUpdate(Array.from(this.locations.values()))
    }
  }

  // Alle Positionen abrufen
  getLocations(): DriverLocation[] {
    return Array.from(this.locations.values())
  }

  // Position eines Fahrers abrufen
  getDriverLocation(driverId: string): DriverLocation | undefined {
    return this.locations.get(driverId)
  }
}

// =============================================================================
// HOOK FÜR REACT
// =============================================================================

export function useGpsTracking(
  _driverId: string,
  _companyId: string,
  _vehicleId?: string,
  _autoStart: boolean = true
) {
  // Implementation in separater Datei
}

export function useFleetTracking(_companyId: string) {
  // Implementation in separater Datei
}
