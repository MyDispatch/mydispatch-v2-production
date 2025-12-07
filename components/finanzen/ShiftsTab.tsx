"use client"

/**
 * SCHICHT-TAB KOMPONENTE
 * ======================
 * Zeigt Fahrer-Schichten mit Abrechnungsübersicht
 */

import { useState, useEffect, useMemo } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { format, parseISO, differenceInMinutes } from "date-fns"
import { de } from "date-fns/locale"
import { Clock, Euro, Car, TrendingUp, Calendar, User, Eye } from "lucide-react"
import { safeNumber } from "@/lib/utils/safe-number"

interface Driver {
  id: string
  first_name: string
  last_name: string
  phone?: string
  email?: string
}

interface DriverShift {
  id: string
  driver_id: string
  driver?: Driver
  shift_start: string
  shift_end?: string
  status: "scheduled" | "active" | "break" | "completed" | "cancelled"
  total_bookings: number
  total_revenue: number
  total_distance_km: number
  notes?: string
  admin_notes?: string
  created_at: string
}

interface ShiftsTabProps {
  companyId: string
  drivers: Driver[]
}

const statusLabels: Record<string, string> = {
  scheduled: "Geplant",
  active: "Aktiv",
  break: "Pause",
  completed: "Abgeschlossen",
  cancelled: "Abgebrochen",
}

const statusColors: Record<string, string> = {
  scheduled: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
  active: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
  break: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
  completed: "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200",
  cancelled: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
}

export function ShiftsTab({ companyId, drivers }: ShiftsTabProps) {
  const [shifts, setShifts] = useState<DriverShift[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedDriver, setSelectedDriver] = useState<string>("all")
  const [selectedStatus, setSelectedStatus] = useState<string>("all")
  const [dateFrom, setDateFrom] = useState<string>("")
  const [dateTo, setDateTo] = useState<string>("")

  // Lade Schichten
  useEffect(() => {
    async function loadShifts() {
      setLoading(true)
      try {
        const params = new URLSearchParams()
        params.set("company_id", companyId)
        if (selectedDriver !== "all") params.set("driver_id", selectedDriver)
        if (selectedStatus !== "all") params.set("status", selectedStatus)
        if (dateFrom) params.set("date_from", dateFrom)
        if (dateTo) params.set("date_to", dateTo)

        const res = await fetch(`/api/shifts?${params.toString()}`)
        const data = await res.json()

        if (data.shifts) {
          setShifts(data.shifts)
        }
      } catch (error) {
        console.error("Fehler beim Laden der Schichten:", error)
      } finally {
        setLoading(false)
      }
    }

    loadShifts()
  }, [selectedDriver, selectedStatus, dateFrom, dateTo])

  // Statistiken berechnen
  const stats = useMemo(() => {
    const completedShifts = shifts.filter(s => s.status === "completed")
    const totalRevenue = completedShifts.reduce((sum, s) => sum + safeNumber(s.total_revenue), 0)
    const totalBookings = completedShifts.reduce((sum, s) => sum + safeNumber(s.total_bookings), 0)
    const totalDistance = completedShifts.reduce((sum, s) => sum + safeNumber(s.total_distance_km), 0)
    const totalHours = completedShifts.reduce((sum, s) => {
      if (s.shift_start && s.shift_end) {
        return sum + differenceInMinutes(parseISO(s.shift_end), parseISO(s.shift_start)) / 60
      }
      return sum
    }, 0)

    return {
      shiftCount: completedShifts.length,
      totalRevenue,
      totalBookings,
      totalDistance,
      totalHours,
      avgRevenuePerShift: completedShifts.length > 0 ? totalRevenue / completedShifts.length : 0,
      avgRevenuePerHour: totalHours > 0 ? totalRevenue / totalHours : 0,
    }
  }, [shifts])

  // Schichtdauer formatieren
  const formatDuration = (shift: DriverShift): string => {
    if (!shift.shift_start || !shift.shift_end) return "-"
    const minutes = differenceInMinutes(parseISO(shift.shift_end), parseISO(shift.shift_start))
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    return `${hours}h ${mins}min`
  }

  return (
    <div className="space-y-6">
      {/* Statistik-Karten */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Calendar className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Schichten</p>
                <p className="text-2xl font-bold">{stats.shiftCount}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-500/10 rounded-lg">
                <Euro className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Gesamtumsatz</p>
                <p className="text-2xl font-bold">{stats.totalRevenue.toFixed(2)} €</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-500/10 rounded-lg">
                <Car className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Fahrten</p>
                <p className="text-2xl font-bold">{stats.totalBookings}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-orange-500/10 rounded-lg">
                <TrendingUp className="h-5 w-5 text-orange-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Ø pro Stunde</p>
                <p className="text-2xl font-bold">{stats.avgRevenuePerHour.toFixed(2)} €</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filter */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Schichtübersicht</CardTitle>
          <CardDescription>Alle Fahrer-Schichten mit Abrechnungsdetails</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4 mb-6">
            <Select value={selectedDriver} onValueChange={setSelectedDriver}>
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="Fahrer wählen" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Alle Fahrer</SelectItem>
                {drivers.map(driver => (
                  <SelectItem key={driver.id} value={driver.id}>
                    {driver.first_name} {driver.last_name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={selectedStatus} onValueChange={setSelectedStatus}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Alle Status</SelectItem>
                <SelectItem value="scheduled">Geplant</SelectItem>
                <SelectItem value="active">Aktiv</SelectItem>
                <SelectItem value="completed">Abgeschlossen</SelectItem>
                <SelectItem value="cancelled">Abgebrochen</SelectItem>
              </SelectContent>
            </Select>

            <Input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="w-40"
              placeholder="Von"
            />
            <Input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="w-40"
              placeholder="Bis"
            />
          </div>

          {/* Tabelle */}
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : shifts.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Clock className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>Keine Schichten gefunden</p>
            </div>
          ) : (
            <div className="border rounded-lg overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Fahrer</TableHead>
                    <TableHead>Datum</TableHead>
                    <TableHead>Schichtzeit</TableHead>
                    <TableHead>Dauer</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Fahrten</TableHead>
                    <TableHead className="text-right">Umsatz</TableHead>
                    <TableHead className="text-right">km</TableHead>
                    <TableHead></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {shifts.map((shift) => (
                    <TableRow key={shift.id}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                            <User className="h-4 w-4 text-primary" />
                          </div>
                          <span className="font-medium">
                            {shift.driver?.first_name} {shift.driver?.last_name}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        {format(parseISO(shift.shift_start), "dd.MM.yyyy", { locale: de })}
                      </TableCell>
                      <TableCell>
                        <span className="text-sm">
                          {format(parseISO(shift.shift_start), "HH:mm")}
                          {shift.shift_end && ` - ${format(parseISO(shift.shift_end), "HH:mm")}`}
                        </span>
                      </TableCell>
                      <TableCell>{formatDuration(shift)}</TableCell>
                      <TableCell>
                        <Badge className={statusColors[shift.status] || "bg-gray-100"}>
                          {statusLabels[shift.status] || shift.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right font-medium">
                        {shift.total_bookings}
                      </TableCell>
                      <TableCell className="text-right font-medium text-green-600">
                        {safeNumber(shift.total_revenue).toFixed(2)} €
                      </TableCell>
                      <TableCell className="text-right text-muted-foreground">
                        {safeNumber(shift.total_distance_km).toFixed(1)}
                      </TableCell>
                      <TableCell>
                        <Button variant="ghost" size="sm">
                          <Eye className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
