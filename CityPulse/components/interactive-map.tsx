"use client"
import { useEffect, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Navigation, MapPin, Plus, Layers } from "lucide-react"

interface Report {
  id: string
  title: string
  latitude: number | null
  longitude: number | null
  category: string
  status: string
  priority: string
  created_at: string
}

interface Project {
  id: string
  title: string
  latitude: number | null
  longitude: number | null
  status: string
  category: string
}

interface InteractiveMapProps {
  reports: Report[]
  projects?: Project[]
  onLocationSelect?: (lat: number, lng: number, address?: string) => void
  height?: string
  showControls?: boolean
}

const isValidCoordinate = (lat: number | null, lng: number | null): boolean => {
  if (lat === null || lng === null) return false
  return lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180 && !isNaN(lat) && !isNaN(lng)
}

export function InteractiveMap({
  reports,
  projects = [],
  onLocationSelect,
  height = "h-96",
  showControls = true,
}: InteractiveMapProps) {
  const mapRef = useRef<HTMLDivElement>(null)
  const leafletMapRef = useRef<any>(null)
  const markersRef = useRef<any[]>([])
  const isMountedRef = useRef(true)
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number; accuracy?: number } | null>(null)
  const [locationError, setLocationError] = useState<string | null>(null)
  const [isTracking, setIsTracking] = useState(false)
  const [selectedMarker, setSelectedMarker] = useState<Report | Project | null>(null)
  const [showReports, setShowReports] = useState(true)
  const [showProjects, setShowProjects] = useState(true)
  const [isMapLoaded, setIsMapLoaded] = useState(false)
  const [watchId, setWatchId] = useState<number | null>(null)

  useEffect(() => {
    const initializeMap = async () => {
      if (typeof window === "undefined" || !mapRef.current) return
      
      // Prevent multiple initializations
      if (leafletMapRef.current || isMapLoaded) {
        return
      }
      
      // Check if the DOM element already has a Leaflet map instance
      if ((mapRef.current as any)._leaflet_id) {
        console.warn("Map container already has a Leaflet instance, skipping initialization")
        return
      }
      
      // Additional safety check - ensure no existing map instance
      if (mapRef.current.querySelector('.leaflet-container')) {
        console.warn("Map container already has Leaflet elements, skipping initialization")
        return
      }
      
      // Wait for next tick to ensure DOM is fully ready
      await new Promise(resolve => setTimeout(resolve, 0))
      
      // Double-check after the tick
      if (!mapRef.current || leafletMapRef.current || isMapLoaded) {
        return
      }

      try {
        // Dynamically import Leaflet to avoid SSR issues
        const L = (await import("leaflet")).default

        // Fix for default markers
        delete (L.Icon.Default.prototype as any)._getIconUrl
        L.Icon.Default.mergeOptions({
          iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
          iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
          shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
        })

        // Initialize map with default center (NYC)
        const map = L.map(mapRef.current).setView([40.7128, -74.006], 12)

        // Add OpenStreetMap tiles
        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution: "© OpenStreetMap contributors",
        }).addTo(map)

        // Handle map clicks for location selection
        if (onLocationSelect) {
          map.on("click", (e: any) => {
            const { lat, lng } = e.latlng
            if (isValidCoordinate(lat, lng)) {
              onLocationSelect(lat, lng)
            }
          })
        }

        leafletMapRef.current = map
        
        // Only set state if component is still mounted
        if (isMountedRef.current) {
          setIsMapLoaded(true)
          // Auto-get user location
          getCurrentLocation()
        }
      } catch (error) {
        console.error("Failed to initialize map:", error)
        if (isMountedRef.current) {
          setLocationError("Failed to load map. Please refresh the page.")
        }
      }
    }

    initializeMap()

    // Single cleanup function for the entire component
    return () => {
      isMountedRef.current = false
      stopLocationWatching()
      
      // Clean up markers first
      if (leafletMapRef.current) {
        try {
          markersRef.current.forEach((marker) => {
            try {
              if (marker && leafletMapRef.current && leafletMapRef.current.hasLayer(marker)) {
                leafletMapRef.current.removeLayer(marker)
              }
            } catch (error) {
              console.warn("Error removing marker during cleanup:", error)
            }
          })
          markersRef.current = []
          
          // Remove the map
          leafletMapRef.current.remove()
          leafletMapRef.current = null
          setIsMapLoaded(false)
          
          // Clear the Leaflet instance ID from the DOM element
          if (mapRef.current) {
            delete (mapRef.current as any)._leaflet_id
          }
          
          // Clear any remaining Leaflet elements from the DOM
          if (mapRef.current) {
            const leafletElements = mapRef.current.querySelectorAll('.leaflet-container, .leaflet-pane, .leaflet-control')
            leafletElements.forEach(el => el.remove())
          }
        } catch (error) {
          console.warn("Error during map cleanup:", error)
        }
      }
    }
  }, [onLocationSelect])

  useEffect(() => {
    if (!leafletMapRef.current || !isMapLoaded) return

    try {
      const L = require("leaflet")

      // Clear existing markers safely
      markersRef.current.forEach((marker) => {
        try {
          if (marker && leafletMapRef.current && leafletMapRef.current.hasLayer(marker)) {
            leafletMapRef.current.removeLayer(marker)
          }
        } catch (error) {
          console.warn("Error removing marker:", error)
        }
      })
      markersRef.current = []

      // Add report markers with coordinate validation
      if (showReports) {
        reports.forEach((report) => {
          if (isValidCoordinate(report.latitude, report.longitude)) {
            try {
              const color = getMarkerColor(report)
              const marker = L.circleMarker([report.latitude!, report.longitude!], {
                radius: 8,
                fillColor: color,
                color: "#fff",
                weight: 2,
                opacity: 1,
                fillOpacity: 0.8,
              }).addTo(leafletMapRef.current)

              marker.bindPopup(`
                <div class="p-2">
                  <h4 class="font-medium text-sm mb-1">${report.title}</h4>
                  <p class="text-xs text-gray-600 mb-1">${report.category}</p>
                  <span class="inline-block px-2 py-1 text-xs rounded-full bg-gray-100">${report.status.replace("_", " ")}</span>
                  <p class="text-xs text-gray-500 mt-1">Reported ${new Date(report.created_at).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric'
                  })}</p>
                  <p class="text-xs text-gray-400 mt-1">Coords: ${report.latitude!.toFixed(6)}, ${report.longitude!.toFixed(6)}</p>
                </div>
              `)

              markersRef.current.push(marker)
            } catch (error) {
              console.warn("Error adding report marker:", error)
            }
          }
        })
      }

      // Add project markers with coordinate validation
      if (showProjects) {
        projects.forEach((project) => {
          if (isValidCoordinate(project.latitude, project.longitude)) {
            try {
              const color = getMarkerColor(project)
              const marker = L.marker([project.latitude!, project.longitude!], {
                icon: L.divIcon({
                  className: "custom-project-marker",
                  html: `<div style="background-color: ${color}; width: 16px; height: 16px; border: 2px solid white; border-radius: 2px;"></div>`,
                  iconSize: [16, 16],
                  iconAnchor: [8, 8],
                }),
              }).addTo(leafletMapRef.current)

              marker.bindPopup(`
                <div class="p-2">
                  <h4 class="font-medium text-sm mb-1">${project.title}</h4>
                  <p class="text-xs text-gray-600 mb-1">${project.category}</p>
                  <span class="inline-block px-2 py-1 text-xs rounded-full bg-gray-100">${project.status.replace("_", " ")}</span>
                  <p class="text-xs text-gray-400 mt-1">Coords: ${project.latitude!.toFixed(6)}, ${project.longitude!.toFixed(6)}</p>
                </div>
              `)

              markersRef.current.push(marker)
            } catch (error) {
              console.warn("Error adding project marker:", error)
            }
          }
        })
      }
    } catch (error) {
      console.error("Error updating markers:", error)
    }
  }, [reports, projects, showReports, showProjects, isMapLoaded])

  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      if (isMountedRef.current) {
        setLocationError("Geolocation is not supported by this browser.")
      }
      return
    }

    if (isMountedRef.current) {
      setIsTracking(true)
    }

    // Try to get high accuracy location first
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude
        const lng = position.coords.longitude
        const accuracy = position.coords.accuracy

        if (!isValidCoordinate(lat, lng)) {
          if (isMountedRef.current) {
            setLocationError("Invalid location coordinates received.")
            setIsTracking(false)
          }
          return
        }

        const newLocation = { lat, lng, accuracy }
        
        // Only set state if component is still mounted
        if (isMountedRef.current) {
          setUserLocation(newLocation)
          setLocationError(null)
          setIsTracking(false)
        }

        // Center map on user location if map is loaded
        if (leafletMapRef.current && isMountedRef.current) {
          leafletMapRef.current.setView([newLocation.lat, newLocation.lng], 16) // Increased zoom for better precision

          // Add user location marker with accuracy circle
          const L = require("leaflet")
          
          // Add accuracy circle if accuracy is available
          if (accuracy && accuracy > 0) {
            const accuracyCircle = L.circle([newLocation.lat, newLocation.lng], {
              radius: accuracy,
              color: "#3b82f6",
              fillColor: "#3b82f6",
              fillOpacity: 0.1,
              weight: 1,
            }).addTo(leafletMapRef.current)
            markersRef.current.push(accuracyCircle)
          }

          const userMarker = L.circleMarker([newLocation.lat, newLocation.lng], {
            radius: Math.max(8, Math.min(15, 15 - (accuracy || 0) / 20)), // Dynamic radius based on accuracy
            fillColor: "#3b82f6",
            color: "#fff",
            weight: 3,
            opacity: 1,
            fillOpacity: 0.8,
          }).addTo(leafletMapRef.current)

          userMarker.bindPopup(`
            <div class="p-2">
              <strong>Your Location</strong>
              <p class="text-xs text-gray-400 mt-1">Coords: ${lat.toFixed(6)}, ${lng.toFixed(6)}</p>
              ${accuracy ? `<p class="text-xs text-gray-400">Accuracy: ±${Math.round(accuracy)}m</p>` : ''}
            </div>
          `)
          markersRef.current.push(userMarker)
        }

        // Start continuous monitoring for better accuracy
        startLocationWatching()
      },
      (error) => {
        // If high accuracy fails, try with lower accuracy
        if (error.code === error.TIMEOUT) {
          console.log("High accuracy failed, trying with lower accuracy...")
          navigator.geolocation.getCurrentPosition(
            (position) => {
              const lat = position.coords.latitude
              const lng = position.coords.longitude
              const accuracy = position.coords.accuracy || 100

              if (!isValidCoordinate(lat, lng)) {
                if (isMountedRef.current) {
                  setLocationError("Invalid location coordinates received.")
                  setIsTracking(false)
                }
                return
              }

              const newLocation = { lat, lng, accuracy }
              
              if (isMountedRef.current) {
                setUserLocation(newLocation)
                setLocationError(null)
                setIsTracking(false)
              }

              if (leafletMapRef.current && isMountedRef.current) {
                leafletMapRef.current.setView([newLocation.lat, newLocation.lng], 15)

                const L = require("leaflet")
                const userMarker = L.circleMarker([newLocation.lat, newLocation.lng], {
                  radius: 10,
                  fillColor: "#f59e0b", // Orange for lower accuracy
                  color: "#fff",
                  weight: 3,
                  opacity: 1,
                  fillOpacity: 0.8,
                }).addTo(leafletMapRef.current)

                userMarker.bindPopup(`
                  <div class="p-2">
                    <strong>Your Location (Lower Accuracy)</strong>
                    <p class="text-xs text-gray-400 mt-1">Coords: ${lat.toFixed(6)}, ${lng.toFixed(6)}</p>
                    <p class="text-xs text-gray-400">Accuracy: ±${Math.round(accuracy)}m</p>
                  </div>
                `)
                markersRef.current.push(userMarker)
              }
            },
            (fallbackError) => {
              let errorMessage = "Unable to retrieve your location."
              switch (fallbackError.code) {
                case fallbackError.PERMISSION_DENIED:
                  errorMessage = "Location access denied. Please enable location permissions."
                  break
                case fallbackError.POSITION_UNAVAILABLE:
                  errorMessage = "Location information is unavailable."
                  break
                case fallbackError.TIMEOUT:
                  errorMessage = "Location request timed out."
                  break
              }
              if (isMountedRef.current) {
                setLocationError(errorMessage)
                setIsTracking(false)
              }
            },
            {
              enableHighAccuracy: false,
              timeout: 15000,
              maximumAge: 30000,
            }
          )
          return
        }

        let errorMessage = "Unable to retrieve your location."

        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = "Location access denied. Please enable location permissions."
            break
          case error.POSITION_UNAVAILABLE:
            errorMessage = "Location information is unavailable."
            break
          case error.TIMEOUT:
            errorMessage = "Location request timed out."
            break
        }

        if (isMountedRef.current) {
          setLocationError(errorMessage)
          setIsTracking(false)
        }
        console.error("Geolocation error:", error)
      },
      {
        enableHighAccuracy: true,
        timeout: 20000, // Increased timeout for better GPS signal
        maximumAge: 0, // Always get fresh location
      },
    )
  }

  const startLocationWatching = () => {
    if (!navigator.geolocation) return

    try {
      const watchId = navigator.geolocation.watchPosition(
        (position) => {
          const lat = position.coords.latitude
          const lng = position.coords.longitude
          const accuracy = position.coords.accuracy

          if (!isValidCoordinate(lat, lng)) return

          // Only update if we get better accuracy or significant movement
          const shouldUpdate = !userLocation || 
            (accuracy && (!userLocation.accuracy || accuracy < userLocation.accuracy)) ||
            (userLocation && (Math.abs(lat - userLocation.lat) > 0.0001 || Math.abs(lng - userLocation.lng) > 0.0001))

          if (shouldUpdate && isMountedRef.current) {
            const newLocation = { lat, lng, accuracy }
            setUserLocation(newLocation)

            // Update map if it's loaded
            if (leafletMapRef.current) {
              // Update user marker position
              markersRef.current.forEach((marker) => {
                if (marker && marker._popup && marker._popup.getContent().includes("Your Location")) {
                  marker.setLatLng([lat, lng])
                  
                  // Update popup content
                  marker.bindPopup(`
                    <div class="p-2">
                      <strong>Your Location</strong>
                      <p class="text-xs text-gray-400 mt-1">Coords: ${lat.toFixed(6)}, ${lng.toFixed(6)}</p>
                      ${accuracy ? `<p class="text-xs text-gray-400">Accuracy: ±${Math.round(accuracy)}m</p>` : ''}
                    </div>
                  `)
                }
              })
            }
          }
        },
        (error) => {
          console.warn("Location watching error:", error)
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 5000,
        }
      )

      // Store watch ID for cleanup
      if (isMountedRef.current) {
        setWatchId(watchId)
      }
    } catch (error) {
      console.warn("Failed to start location watching:", error)
    }
  }

  const stopLocationWatching = () => {
    if (watchId && navigator.geolocation) {
      navigator.geolocation.clearWatch(watchId)
      setWatchId(null)
    }
  }

  const getMarkerColor = (item: Report | Project) => {
    if ("priority" in item) {
      // It's a report
      switch (item.status) {
        case "resolved":
          return "#10b981" // green
        case "in_progress":
          return "#f59e0b" // yellow
        case "rejected":
          return "#ef4444" // red
        default:
          return "#3b82f6" // blue
      }
    } else {
      // It's a project
      switch (item.status) {
        case "completed":
          return "#059669" // green-600
        case "in_progress":
          return "#f97316" // orange
        case "planned":
          return "#8b5cf6" // purple
        default:
          return "#6b7280" // gray
      }
    }
  }

  return (
    <div className={`${height} relative rounded-lg overflow-hidden border`}>
      {/* Leaflet CSS */}
      <link
        rel="stylesheet"
        href="https://unpkg.com/leaflet@1.7.1/dist/leaflet.css"
        integrity="sha512-xodZBNTC5n17Xt2atTPuE1HxjVMSvLVW9ocqUKLsCC5CXdbqCmblAshOMAS6/keqq/sMZMZ19scR4PsZChSR7A=="
        crossOrigin=""
      />

      {/* Map Container */}
      <div ref={mapRef} className="absolute inset-0 z-0" />

      {/* Loading overlay */}
      {!isMapLoaded && (
        <div className="absolute inset-0 bg-gray-100 flex items-center justify-center z-10">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
            <p className="text-sm text-gray-600">Loading map...</p>
          </div>
        </div>
      )}

      {/* Controls */}
      {showControls && (
        <div className="absolute top-4 right-4 flex flex-col space-y-2 z-30">
          <Button
            size="sm"
            variant="secondary"
            onClick={getCurrentLocation}
            disabled={isTracking}
            className="bg-white/90 backdrop-blur-sm"
          >
            <Navigation className="h-4 w-4" />
          </Button>

          <div className="bg-white/90 backdrop-blur-sm rounded-md p-2">
            <div className="flex flex-col space-y-1">
              <Button
                size="sm"
                variant={showReports ? "default" : "ghost"}
                onClick={() => setShowReports(!showReports)}
                className="text-xs"
              >
                <MapPin className="h-3 w-3 mr-1" />
                Reports
              </Button>
              <Button
                size="sm"
                variant={showProjects ? "default" : "ghost"}
                onClick={() => setShowProjects(!showProjects)}
                className="text-xs"
              >
                <Layers className="h-3 w-3 mr-1" />
                Projects
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Location Status */}
      <div className="absolute top-4 left-4 z-30">
        {userLocation && (
          <Badge variant="secondary" className="bg-white/90 backdrop-blur-sm">
            <Navigation className="h-3 w-3 mr-1" />
            Location: {userLocation.lat.toFixed(6)}, {userLocation.lng.toFixed(6)}
            {userLocation.accuracy && (
              <span className="ml-2 text-xs">±{Math.round(userLocation.accuracy)}m</span>
            )}
          </Badge>
        )}
        {locationError && (
          <Badge variant="destructive" className="bg-red-100 text-red-800">
            {locationError}
          </Badge>
        )}
        {isTracking && (
          <Badge variant="secondary" className="bg-blue-100 text-blue-800">
            Getting location...
          </Badge>
        )}
      </div>

      {/* Legend */}
      <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur-sm rounded-lg p-3 z-30">
        <h3 className="font-medium text-sm mb-2">Map Legend</h3>
        <div className="space-y-1 text-xs">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-blue-600 rounded-full"></div>
            <span>Your Location</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
            <span>Pending Reports</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
            <span>In Progress</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-green-500 rounded-full"></div>
            <span>Resolved</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-purple-500 rounded-sm"></div>
            <span>Projects</span>
          </div>
        </div>
      </div>

      {/* Selected Marker Info */}
      {selectedMarker && (
        <div className="absolute bottom-4 right-4 z-30 max-w-xs">
          <Card>
            <CardContent className="p-3">
              <div className="flex items-start justify-between mb-2">
                <h4 className="font-medium text-sm line-clamp-2">{selectedMarker.title}</h4>
                <Button size="sm" variant="ghost" onClick={() => setSelectedMarker(null)} className="h-6 w-6 p-0">
                  ×
                </Button>
              </div>
              <div className="flex items-center space-x-2 text-xs">
                <Badge
                  variant="secondary"
                  className={
                    getMarkerColor(selectedMarker)
                      .replace("bg-", "bg-")
                      .replace("-500", "-100")
                      .replace("-600", "-100") + " text-gray-800"
                  }
                >
                  {selectedMarker.status.replace("_", " ")}
                </Badge>
                <span className="text-gray-500">{selectedMarker.category}</span>
              </div>
              {"created_at" in selectedMarker && (
                <p className="text-xs text-gray-500 mt-1">
                  Reported {new Date(selectedMarker.created_at).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric'
                  })}
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Click to add instruction */}
      {onLocationSelect && (
        <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 z-30">
          <Badge variant="secondary" className="bg-white/90 backdrop-blur-sm">
            <Plus className="h-3 w-3 mr-1" />
            Click on map to select location
          </Badge>
        </div>
      )}
    </div>
  )
}
