"use client"

/**
 * MYDISPATCH GPS TRACKING HOOKS
 *
 * React Hooks für GPS-Tracking Integration
 * - useGpsTracking: Für Fahrer zum Senden
 * - useFleetTracking: Für Dashboard zum Empfangen
 * - useRealtimeLocations: Für Live-Karte
 */

import { useState, useEffect, useCallback, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
import {
  GpsTracker,
  FleetTracker,
  GpsPosition,
  DriverLocation,
  TrackingConfig
} from './gps-tracker'

// =============================================================================
// DRIVER GPS HOOK
// =============================================================================

interface UseGpsTrackingOptions {
  autoStart?: boolean
  config?: Partial<TrackingConfig>
  onPositionUpdate?: (position: GpsPosition) => void
  onError?: (error: string) => void
}

interface UseGpsTrackingReturn {
  isTracking: boolean
  currentPosition: GpsPosition | null
  accuracy: number | null
  speed: number | null
  heading: number | null
  start: () => Promise<boolean>
  stop: () => void
  enableBatteryMode: () => void
  disableBatteryMode: () => void
}

export function useGpsTracking(
  driverId: string,
  companyId: string,
  vehicleId?: string,
  options: UseGpsTrackingOptions = {}
): UseGpsTrackingReturn {
  const { autoStart = false, config, onPositionUpdate, onError } = options

  const [isTracking, setIsTracking] = useState(false)
  const [currentPosition, setCurrentPosition] = useState<GpsPosition | null>(null)
  const trackerRef = useRef<GpsTracker | null>(null)

  // Tracker initialisieren
  useEffect(() => {
    trackerRef.current = new GpsTracker(driverId, companyId, vehicleId, config)

    if (autoStart) {
      trackerRef.current.start().then(success => {
        setIsTracking(success)
        if (!success) {
          onError?.('GPS-Tracking konnte nicht gestartet werden')
        }
      })
    }

    return () => {
      trackerRef.current?.stop()
    }
  }, [driverId, companyId, vehicleId, autoStart, config, onError])

  // Position Updates
  useEffect(() => {
    const interval = setInterval(() => {
      const pos = trackerRef.current?.getLastPosition()
      if (pos) {
        setCurrentPosition(pos)
        onPositionUpdate?.(pos)
      }
    }, 1000)

    return () => clearInterval(interval)
  }, [onPositionUpdate])

  const start = useCallback(async () => {
    if (!trackerRef.current) return false
    const success = await trackerRef.current.start()
    setIsTracking(success)
    return success
  }, [])

  const stop = useCallback(() => {
    trackerRef.current?.stop()
    setIsTracking(false)
  }, [])

  const enableBatteryMode = useCallback(() => {
    trackerRef.current?.enableBatteryOptimization()
  }, [])

  const disableBatteryMode = useCallback(() => {
    trackerRef.current?.disableBatteryOptimization()
  }, [])

  return {
    isTracking,
    currentPosition,
    accuracy: currentPosition?.accuracy ?? null,
    speed: currentPosition?.speed ?? null,
    heading: currentPosition?.heading ?? null,
    start,
    stop,
    enableBatteryMode,
    disableBatteryMode
  }
}

// =============================================================================
// FLEET TRACKING HOOK (Dashboard)
// =============================================================================

// Type-Alias für Rückwärtskompatibilität mit v0-header-component
export type FleetPosition = DriverLocation

interface UseFleetTrackingReturn {
  locations: DriverLocation[]
  isConnected: boolean
  getDriverLocation: (driverId: string) => DriverLocation | undefined
  refresh: () => Promise<void>
}

export function useFleetTracking(companyId: string): UseFleetTrackingReturn {
  const [locations, setLocations] = useState<DriverLocation[]>([])
  const [isConnected, setIsConnected] = useState(false)
  const trackerRef = useRef<FleetTracker | null>(null)

  useEffect(() => {
    trackerRef.current = new FleetTracker(companyId)

    trackerRef.current.start((newLocations) => {
      setLocations(newLocations)
      setIsConnected(true)
    })

    return () => {
      trackerRef.current?.stop()
    }
  }, [companyId])

  const getDriverLocation = useCallback((driverId: string) => {
    return trackerRef.current?.getDriverLocation(driverId)
  }, [])

  const refresh = useCallback(async () => {
    // Tracker neu starten für frische Daten
    trackerRef.current?.stop()
    trackerRef.current = new FleetTracker(companyId)
    await trackerRef.current.start(setLocations)
  }, [companyId])

  return {
    locations,
    isConnected,
    getDriverLocation,
    refresh
  }
}

// =============================================================================
// REALTIME LOCATIONS HOOK (für Karte)
// =============================================================================

interface RealtimeLocation {
  id: string
  driverId: string
  driverName?: string
  vehicleId?: string
  vehiclePlate?: string
  lat: number
  lng: number
  status: 'available' | 'busy' | 'offline'
  speed?: number
  heading?: number
  lastUpdate: Date
}

export function useRealtimeLocations(companyId: string) {
  const [locations, setLocations] = useState<RealtimeLocation[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    // Initial laden
    const loadLocations = async () => {
      const { data } = await supabase
        .from('driver_locations')
        .select(`
          *,
          driver:drivers(id, first_name, last_name),
          vehicle:vehicles(id, license_plate)
        `)
        .eq('company_id', companyId)
        .gte('last_update', new Date(Date.now() - 10 * 60 * 1000).toISOString())

      if (data) {
        setLocations(data.map((loc: any) => ({
          id: loc.id,
          driverId: loc.driver_id,
          driverName: loc.driver ? `${loc.driver.first_name} ${loc.driver.last_name}` : undefined,
          vehicleId: loc.vehicle_id,
          vehiclePlate: loc.vehicle?.license_plate,
          lat: loc.lat,
          lng: loc.lng,
          status: loc.status,
          speed: loc.speed,
          heading: loc.heading,
          lastUpdate: new Date(loc.last_update)
        })))
      }
      setIsLoading(false)
    }

    loadLocations()

    // Realtime Updates
    const channel = supabase
      .channel(`locations:${companyId}`)
      .on('broadcast', { event: 'driver_location' }, (payload: any) => {
        const loc = payload.payload as DriverLocation
        setLocations(prev => {
          const existing = prev.findIndex(l => l.driverId === loc.driverId)
          const newLoc: RealtimeLocation = {
            id: loc.driverId,
            driverId: loc.driverId,
            vehicleId: loc.vehicleId,
            lat: loc.position.lat,
            lng: loc.position.lng,
            status: loc.status === 'active' ? 'busy' : 'offline',
            speed: loc.position.speed ?? undefined,
            heading: loc.position.heading ?? undefined,
            lastUpdate: new Date(loc.lastUpdate)
          }

          if (existing >= 0) {
            const updated = [...prev]
            updated[existing] = { ...prev[existing], ...newLoc }
            return updated
          }
          return [...prev, newLoc]
        })
      })
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [companyId, supabase])

  return { locations, isLoading }
}

// =============================================================================
// AUTO-REFRESH HOOK
// =============================================================================

export function useAutoRefresh<T>(
  fetchFn: () => Promise<T>,
  intervalMs: number = 30000
) {
  const [data, setData] = useState<T | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null)

  useEffect(() => {
    let mounted = true

    const refresh = async () => {
      try {
        const result = await fetchFn()
        if (mounted) {
          setData(result)
          setLastUpdate(new Date())
          setIsLoading(false)
        }
      } catch (error) {
        console.error('Auto-refresh error:', error)
      }
    }

    // Initial
    refresh()

    // Interval
    const interval = setInterval(refresh, intervalMs)

    return () => {
      mounted = false
      clearInterval(interval)
    }
  }, [fetchFn, intervalMs])

  return { data, isLoading, lastUpdate }
}
