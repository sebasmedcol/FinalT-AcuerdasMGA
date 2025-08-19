"use client"

import { useState, useEffect } from "react"
import { Box, Chip, Dialog, Typography, TextField, Button, Grid, DialogContent, IconButton } from "@mui/material"
import { Person as PersonIcon, AccessTime as TimeIcon, CheckCircle, Cancel, Close as CloseIcon } from "@mui/icons-material"
import { GenericList } from "../../../shared/components/GenericList"
import { useAuth } from "../../../features/auth/context/AuthContext"

import { ScheduleModal } from "../components/ScheduleModal"
import AlertProvider from "../../../shared/components/AlertProvider"
import { ConfirmationDialog } from "../../../shared/components/ConfirmationDialog"
import axios from "axios"

// Días para mostrar en español
const dayNames = {
  L: "Lunes",
  M: "Martes",
  X: "Miércoles",
  J: "Jueves",
  V: "Viernes",
  S: "Sábado",
  D: "Domingo",
}

// Componente que replica EXACTAMENTE el StatusButton original
const ProgramacionStatusButton = ({ active, onClick }) => {
  return (
    <Button
      onClick={onClick}
      variant="outlined"
      size="small"
      startIcon={active ? <CheckCircle /> : <Cancel />}
      sx={{
        borderRadius: "16px", // Más redondeado como el original
        textTransform: "none",
        fontWeight: 500,
        fontSize: "0.75rem", // Tamaño de fuente más pequeño
        minWidth: "70px", // Ancho mínimo más pequeño
        height: "24px", // Altura más pequeña
        px: 1, // Padding horizontal más pequeño
        borderColor: active ? "#4caf50" : "#f44336",
        color: active ? "#4caf50" : "#f44336",
        backgroundColor: "transparent",
        "&:hover": {
          borderColor: active ? "#388e3c" : "#d32f2f",
          backgroundColor: active ? "rgba(76, 175, 80, 0.04)" : "rgba(244, 67, 54, 0.04)",
        },
        "& .MuiButton-startIcon": {
          marginRight: "2px", // Espacio más pequeño entre icono y texto
          "& svg": {
            fontSize: "14px", // Icono más pequeño
          },
        },
      }}
    >
      {active ? "Activo" : "Cancelado"}
    </Button>
  )
}

const ProgramacionProfesores = () => {
  const { user } = useAuth(); // Obtener el usuario autenticado
  const [profesores, setProfesores] = useState([])
  const [events, setEvents] = useState([])
  const [selectedEvent, setSelectedEvent] = useState(null)
  const [detailModalOpen, setDetailModalOpen] = useState(false)
  const [scheduleModalOpen, setScheduleModalOpen] = useState(false)
  const [editScheduleData, setEditScheduleData] = useState(null)
  const [alert, setAlert] = useState({ open: false, type: 'success', message: "" })
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false)
  const [eventToDelete, setEventToDelete] = useState(null)
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false)
  const [eventToCancel, setEventToCancel] = useState(null)
  const [cancelMotivo, setCancelMotivo] = useState("")
  const [isEditing, setIsEditing] = useState(false)
  const [loading, setLoading] = useState(true)
  
  // Verificar si el usuario es profesor
  const isProfesor = user?.role === 'profesor';

  // Cargar profesores
  useEffect(() => {
    const fetchProfesores = async () => {
      try {
        const response = await axios.get("http://localhost:3000/api/profesores")
        const toTitleCase = (text) => {
          if (!text || typeof text !== 'string') return ''
          return text
            .toLowerCase()
            .split(' ')
            .filter(Boolean)
            .map(w => w.charAt(0).toUpperCase() + w.slice(1))
            .join(' ')
        }
        const mapped = response.data.map((p) => ({
          id: String(p._id),
          nombre: `${toTitleCase(p.nombres || '')} ${toTitleCase(p.apellidos || '')}`.trim(),
          especialidad: p.especialidades && p.especialidades.length > 0 ? p.especialidades[0] : "Sin especialidad",
          especialidades: Array.isArray(p.especialidades) ? p.especialidades : (p.especialidades ? [p.especialidades] : []),
          color: p.color || "#0455a2",
        }))
        setProfesores(mapped)
        console.log("Profesores cargados:", mapped)
      } catch (error) {
        console.error("Error al cargar profesores:", error)
        setProfesores([])
        setAlert({ open: true, type: 'error', message: "Error al cargar los profesores" })
      }
    }

    fetchProfesores()
  }, [])

  // Cargar programaciones
  useEffect(() => {
    const fetchProgramaciones = async () => {
      try {
        setLoading(true)
        const response = await axios.get("http://localhost:3000/api/programacion_de_profesores")
        console.log("Respuesta de programaciones:", response.data)

        let mapped = response.data.map((prog) => {
          // Manejar diferentes formatos del campo profesor
          let profesorId
          if (typeof prog.profesor === "object" && prog.profesor !== null) {
            profesorId = String(prog.profesor._id || prog.profesor.id)
          } else {
            profesorId = String(prog.profesor)
          }

          return {
            ...prog,
            profesor: profesorId,
          }
        })

        // Si el usuario es profesor, filtrar solo sus programaciones
        if (isProfesor) {
          // Buscar el profesor asociado al usuario logueado
          try {
            const profesorResponse = await axios.get(`http://localhost:3000/api/profesores?usuarioId=${user.id}`)
            if (profesorResponse.data && profesorResponse.data.length > 0) {
              const profesorId = String(profesorResponse.data[0]._id)
              mapped = mapped.filter(prog => String(prog.profesor) === profesorId)
              console.log("Programaciones filtradas para profesor:", mapped)
            }
          } catch (error) {
            console.error("Error al obtener datos del profesor:", error)
          }
        }

        setEvents(mapped)
        console.log("Programaciones procesadas:", mapped)
      } catch (error) {
        console.error("Error al cargar programaciones:", error)
        setEvents([])
        setAlert({ open: true, type: 'error', message: "Error al cargar las programaciones" })
      } finally {
        setLoading(false)
      }
    }

    fetchProgramaciones()
  }, [isProfesor, user?.id])

  // Helpers para calcular horas min/max en formato HH:MM correctamente
  const getMinMaxHorario = (horarios = []) => {
    if (!Array.isArray(horarios) || horarios.length === 0) {
      return { horaInicio: "", horaFin: "" }
    }
    const toMinutes = (t) => {
      if (!t) return null
      const [h, m] = String(t).split(":").map(Number)
      return h * 60 + (m || 0)
    }
    const toHHMM = (mins) => {
      const hh = String(Math.floor(mins / 60)).padStart(2, "0")
      const mm = String(mins % 60).padStart(2, "0")
      return `${hh}:${mm}`
    }
    let minStart = Infinity
    let maxEnd = -Infinity
    for (const h of horarios) {
      const start = toMinutes(h.horaInicio)
      const end = toMinutes(h.horaFin)
      if (start != null && start < minStart) minStart = start
      if (end != null && end > maxEnd) maxEnd = end
    }
    return {
      horaInicio: isFinite(minStart) ? toHHMM(minStart) : "",
      horaFin: isFinite(maxEnd) ? toHHMM(maxEnd) : "",
    }
  }

  // Unir programación con datos del profesor
  const rows =
    events.length > 0 && profesores.length > 0
      ? events
          .map((prog) => {
            // Buscar profesor por ID
            const prof = profesores.find((p) => {
              const profesorId =
                typeof prog.profesor === "object" && prog.profesor !== null
                  ? String(prog.profesor._id || prog.profesor.id)
                  : String(prog.profesor)

              return String(p.id).trim() === profesorId.trim()
            })

            if (!prof) {
              console.warn("No se encontró profesor para programación:", {
                programacion: prog,
                profesorBuscado: prog.profesor,
                profesoresDisponibles: profesores.map((p) => ({ id: p.id, nombre: p.nombre })),
              })
              return null
            }

            // Extraer información de horariosPorDia
            const horariosPorDia = prog.horariosPorDia || []
            const dias = horariosPorDia.map(h => h.dia)
            
            // Calcular rango de horarios para mostrar (conversión a minutos)
            const { horaInicio, horaFin } = getMinMaxHorario(horariosPorDia)

            return {
              id: prog._id,
              profesor: prof.nombre,
              especialidad: prof.especialidad,
              dias: dias,
              horaInicio: horaInicio,
              horaFin: horaFin,
              horariosPorDia: horariosPorDia,
              estado: prog.estado || "activo",
              motivo: prog.motivo || "",
              color: prof.color,
              profesorId: prof.id,
              fechaCreacion: prog.createdAt,
              fechaActualizacion: prog.updatedAt,
            }
          })
          .filter(Boolean)
      : []

  const columns = [
    {
      id: "profesor",
      label: "Profesor",
      render: (value, row) => (
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <PersonIcon sx={{ color: row.color, fontSize: 18 }} />
          <span>{value}</span>
        </Box>
      ),
    },
    {
      id: "dias",
      label: "Días Disponibles",
      render: (dias) => {
        // Detectar patrones comunes
        const allDays = ["L", "M", "X", "J", "V", "S", "D"]
        const weekdays = ["L", "M", "X", "J", "V"]
        const weekend = ["S", "D"]
        const mondayToSaturday = ["L", "M", "X", "J", "V", "S"]

        const sortedDias = [...(dias || [])].sort()

        // Si son todos los días
        if (sortedDias.length === 7 && sortedDias.every((d, i) => d === allDays[i])) {
          return (
            <Chip label="Todos los días" size="small" color="primary" sx={{ fontSize: "0.75rem", fontWeight: 500 }} />
          )
        }

        // Si son días de semana
        if (sortedDias.length === 5 && sortedDias.every((d, i) => d === weekdays[i])) {
          return <Chip label="Lun - Vie" size="small" color="info" sx={{ fontSize: "0.75rem", fontWeight: 500 }} />
        }

        // Si es fin de semana
        if (sortedDias.length === 2 && sortedDias.every((d, i) => d === weekend[i])) {
          return (
            <Chip label="Fin de semana" size="small" color="secondary" sx={{ fontSize: "0.75rem", fontWeight: 500 }} />
          )
        }

        // Si es lunes a sábado
        if (sortedDias.length === 6 && sortedDias.every((d, i) => d === mondayToSaturday[i])) {
          return <Chip label="Lun - Sáb" size="small" color="info" sx={{ fontSize: "0.75rem", fontWeight: 500 }} />
        }

        // Para otros casos, mostrar chips individuales organizados en 2 filas (4 arriba, 3 abajo)
        return (
          <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 0.5 }}>
            {/* Primera fila - máximo 4 días */}
            <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5, justifyContent: "center" }}>
              {dias?.slice(0, 4).map((d) => (
                <Chip key={d} label={dayNames[d] || d} size="small" color="primary" sx={{ fontSize: "0.75rem" }} />
              ))}
            </Box>
            {/* Segunda fila - días restantes */}
            {dias?.length > 4 && (
              <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5, justifyContent: "center" }}>
                {dias?.slice(4).map((d) => (
                  <Chip key={d} label={dayNames[d] || d} size="small" color="primary" sx={{ fontSize: "0.75rem" }} />
                ))}
              </Box>
            )}
          </Box>
        )
      },
    },
    {
      id: "horaInicio",
      label: "Hora de Inicio",
      render: (v) => (
        <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, justifyContent: "center" }}>
          <TimeIcon sx={{ fontSize: 14, color: "text.secondary" }} />
          <Typography variant="body2" sx={{ fontWeight: 500 }}>
            {v}
          </Typography>
        </Box>
      ),
    },
    {
      id: "horaFin",
      label: "Hora de Fin",
      render: (v) => (
        <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, justifyContent: "center" }}>
          <TimeIcon sx={{ fontSize: 14, color: "text.secondary" }} />
          <Typography variant="body2" sx={{ fontWeight: 500 }}>
            {v}
          </Typography>
        </Box>
      ),
    },
    {
      id: "estado",
      label: "Estado",
      render: (value, row) => (
        <ProgramacionStatusButton active={value === "activo"} onClick={() => handleToggleStatus(row.id)} />
      ),
      filterOptions: [
        { value: "activo", label: "Activo" },
        { value: "cancelado", label: "Cancelado" },
      ],
    },
  ]



  // Handlers
  const handleEdit = (row) => {
    // Profesores no pueden editar programaciones
    if (isProfesor) {
      setAlert({ open: true, type: 'info', message: "Los profesores no pueden editar programaciones" })
      return
    }
    
    setIsEditing(true)
    setEditScheduleData({
      profesorId: row.profesorId,
      horariosPorDia: row.horariosPorDia,
      eventId: row.id,
      estado: row.estado,
      motivo: row.motivo || "",
    })
    setScheduleModalOpen(true)
  }

  const handleCreate = () => {
    // Profesores no pueden crear programaciones
    if (isProfesor) {
      setAlert({ open: true, type: 'info', message: "Los profesores no pueden crear programaciones" })
      return
    }
    
    console.log("Creando nueva programación - isEditing será false")
    setIsEditing(false)
    setEditScheduleData({
      profesorId: "",
      horariosPorDia: [],
      estado: "activo",
      motivo: ""
    })
    setScheduleModalOpen(true)
    console.log("Profesores disponibles para selección:", profesoresSinProgramacion.map(p => ({
      id: p.id,
      nombre: p.nombre,
      especialidad: p.especialidad
    })))
  }

  const handleView = (row) => {
    setSelectedEvent(row)
    setDetailModalOpen(true)
  }

  const handleDelete = (event) => {
    // Profesores no pueden eliminar programaciones
    if (isProfesor) {
      setAlert({ open: true, type: 'info', message: "Los profesores no pueden eliminar programaciones" })
      return
    }
    
    setEventToDelete(event)
    setConfirmDialogOpen(true)
  }

  const handleCancel = (event) => {
    // Profesores no pueden cancelar programaciones
    if (isProfesor) {
      setAlert({ open: true, type: 'info', message: "Los profesores no pueden cancelar programaciones" })
      return
    }
    
    if (event.estado === "cancelado") {
      setAlert({ open: true, type: 'info', message: "Esta programación ya está cancelada" })
      return
    }

    setEventToCancel(event)
    setCancelMotivo("")
    setCancelDialogOpen(true)
  }

  const handleConfirmDelete = async () => {
    if (!eventToDelete) return

    try {
      // Verificar si existen clases asociadas a esta programación o a este profesor
      const clasesResponse = await axios.get("http://localhost:3000/api/programacion_de_clases")
      const clases = Array.isArray(clasesResponse.data) ? clasesResponse.data : []
      const tieneClasesAsociadas = clases.some((clase) => {
        const prog = clase.programacionProfesor
        const progId = typeof prog === "object" && prog !== null ? (prog._id || prog.id) : prog
        if (String(progId || "") === String(eventToDelete.id)) return true
        const profesor = typeof prog === "object" && prog !== null ? prog.profesor : null
        const profesorId = typeof profesor === "object" && profesor !== null ? (profesor._id || profesor.id) : profesor
        return String(profesorId || "") === String(eventToDelete.profesorId || "")
      })

      if (tieneClasesAsociadas) {
        setAlert({
          open: true,
          type: 'warning',
          message: "No se puede eliminar la programación porque existen clases asociadas. Cancele o elimine primero las clases.",
        })
        return
      }

      await axios.delete(`http://localhost:3000/api/programacion_de_profesores/${eventToDelete.id}`)
      setEvents((prev) => prev.filter((e) => e._id !== eventToDelete.id))
      setAlert({ open: true, type: 'success', message: "Programación eliminada correctamente" })
    } catch (error) {
      console.error("Error al eliminar:", error)
      setAlert({ open: true, type: 'error', message: error?.response?.data?.message || "Error al eliminar la programación" })
    } finally {
      setConfirmDialogOpen(false)
      setEventToDelete(null)
    }
  }

  const handleConfirmCancel = async () => {
    if (!eventToCancel || !cancelMotivo.trim()) {
      setAlert({ open: true, type: 'info', message: "Por favor, ingrese un motivo para la cancelación" })
      return
    }

    try {
      const eventToUpdate = events.find((e) => e._id === eventToCancel.id)
      if (!eventToUpdate) return

      await axios.put(`http://localhost:3000/api/programacion_de_profesores/${eventToCancel.id}`, {
        ...eventToUpdate,
        estado: "cancelado",
        motivo: cancelMotivo,
      })

      setEvents((prev) =>
        prev.map((e) => (e._id === eventToCancel.id ? { ...e, estado: "cancelado", motivo: cancelMotivo } : e)),
      )

      // Cancelar clases asociadas a esta programación o a este profesor
      let clasesCanceladas = 0
      try {
        const clasesResponse = await axios.get("http://localhost:3000/api/programacion_de_clases")
        const clases = Array.isArray(clasesResponse.data) ? clasesResponse.data : []
        const clasesAsociadas = clases.filter((clase) => {
          if (clase.estado === "cancelada") return false
          const prog = clase.programacionProfesor
          const progId = typeof prog === "object" && prog !== null ? (prog._id || prog.id) : prog
          if (String(progId || "") === String(eventToCancel.id)) return true
          const profesor = typeof prog === "object" && prog !== null ? prog.profesor : null
          const profesorId = typeof profesor === "object" && profesor !== null ? (profesor._id || profesor.id) : profesor
          return String(profesorId || "") === String(eventToCancel.profesorId || "")
        })

        await Promise.all(
          clasesAsociadas.map(async (clase) => {
            try {
              await axios.patch(`http://localhost:3000/api/programacion_de_clases/${clase._id || clase.id}/estado`, {
                estado: "cancelada",
                motivo: `Cancelada por anulación de programación de profesor: ${cancelMotivo.trim()}`,
              })
              clasesCanceladas += 1
            } catch (e) {
              console.error("No se pudo cancelar la clase asociada:", clase?._id || clase?.id, e)
            }
          })
        )
      } catch (e) {
        console.error("Error al cancelar clases asociadas:", e)
      }

      setAlert({
        open: true,
        type: 'success',
        message: clasesCanceladas > 0
          ? `Programación cancelada correctamente. Clases canceladas: ${clasesCanceladas}`
          : "Programación cancelada correctamente",
      })
    } catch (error) {
      console.error("Error al cancelar programación:", error)
      setAlert({ open: true, type: 'error', message: error?.response?.data?.message || "Error al cancelar la programación" })
    } finally {
      setCancelDialogOpen(false)
      setEventToCancel(null)
      setCancelMotivo("")
    }
  }

  const handleScheduleSubmit = async (data) => {
    const { profesorId, horariosPorDia, motivo, estado } = data

    console.log("=== INICIO handleScheduleSubmit ===")
    console.log("Datos recibidos del modal:", data)

    try {
      if (isEditing && editScheduleData) {
        // Actualizar programación existente
        const updateData = {
          profesor: profesorId,
          horariosPorDia: horariosPorDia,
          estado: estado || "activo",
          motivo: motivo || "",
        }

        console.log("Enviando datos de actualización:", updateData)

        await axios.put(`http://localhost:3000/api/programacion_de_profesores/${editScheduleData.eventId}`, updateData)

        setEvents((prev) =>
          prev.map((e) =>
            e._id === editScheduleData.eventId
              ? {
                  ...e,
                  profesor: profesorId,
                  horariosPorDia: horariosPorDia,
                  estado: estado || "activo",
                  motivo: motivo || "",
                }
              : e,
          ),
        )

        // Cascade classes updates based on estado
        let clasesProcesadas = 0
        if ((estado || "activo") === "cancelado") {
          try {
            const clasesResponse = await axios.get("http://localhost:3000/api/programacion_de_clases")
            const clases = Array.isArray(clasesResponse.data) ? clasesResponse.data : []
            const clasesAsociadas = clases.filter((clase) => {
              if (clase.estado === "cancelada") return false
              const prog = clase.programacionProfesor
              const progId = typeof prog === "object" && prog !== null ? (prog._id || prog.id) : prog
              if (String(progId || "") === String(editScheduleData.eventId)) return true
              const profesor = typeof prog === "object" && prog !== null ? prog.profesor : null
              const profesorIdMatch = typeof profesor === "object" && profesor !== null ? (profesor._id || profesor.id) : profesor
              return String(profesorIdMatch || "") === String(profesorId || "")
            })

            await Promise.all(
              clasesAsociadas.map(async (clase) => {
                try {
                  await axios.patch(`http://localhost:3000/api/programacion_de_clases/${clase._id || clase.id}/estado`, {
                    estado: "cancelada",
                    motivo: `Cancelada por anulación de programación de profesor: ${(motivo || '').trim()}`,
                  })
                  clasesProcesadas += 1
                } catch (e) {
                  console.error("No se pudo cancelar la clase asociada:", clase?._id || clase?.id, e)
                }
              })
            )
          } catch (e) {
            console.error("Error al cancelar clases asociadas:", e)
          }
          setAlert({ open: true, type: 'success', message: clasesProcesadas > 0 ? `Programación cancelada y clases canceladas: ${clasesProcesadas}` : "Programación cancelada correctamente" })
        } else if ((estado || "activo") === "activo") {
          try {
            const clasesResponse = await axios.get("http://localhost:3000/api/programacion_de_clases")
            const clases = Array.isArray(clasesResponse.data) ? clasesResponse.data : []
            const clasesAsociadas = clases.filter((clase) => {
              const prog = clase.programacionProfesor
              const progId = typeof prog === "object" && prog !== null ? (prog._id || prog.id) : prog
              const profesor = typeof prog === "object" && prog !== null ? prog.profesor : null
              const profesorIdMatch = typeof profesor === "object" && profesor !== null ? (profesor._id || profesor.id) : profesor
              const coincideProg = String(progId || "") === String(editScheduleData.eventId)
              const coincideProfesor = String(profesorIdMatch || "") === String(profesorId || "")
              return (coincideProg || coincideProfesor) && clase.estado === "cancelada"
            })

            await Promise.all(
              clasesAsociadas.map(async (clase) => {
                try {
                  await axios.patch(`http://localhost:3000/api/programacion_de_clases/${clase._id || clase.id}/estado`, {
                    estado: "programada",
                    motivo: "Reactivada por cambio de estado de programación del profesor",
                  })
                  clasesProcesadas += 1
                } catch (e) {
                  console.error("No se pudo reactivar la clase asociada:", clase?._id || clase?.id, e)
                }
              })
            )
          } catch (e) {
            console.error("Error al reactivar clases asociadas:", e)
          }
          setAlert({ open: true, type: 'success', message: clasesProcesadas > 0 ? `Programación activada y clases reactivadas: ${clasesProcesadas}` : "Programación actualizada a activa" })
        } else {
          setAlert({ open: true, type: 'success', message: "Programación actualizada correctamente" })
        }
      } else {
        // Crear nueva programación
        const newData = {
          profesor: profesorId,
          horariosPorDia: horariosPorDia,
          estado: "activo",
          motivo: motivo || "",
        }

        console.log("=== DATOS FINALES PARA ENVÍO ===")
        console.log("Objeto completo:", newData)
        console.log("JSON stringificado:", JSON.stringify(newData, null, 2))

        const response = await axios.post("http://localhost:3000/api/programacion_de_profesores", newData)

        console.log("Respuesta del servidor:", response.data)

        // Procesar la respuesta para extraer el ID del profesor si viene como objeto
        const newEvent = {
          _id: response.data._id,
          profesor: profesorId, // Usar el ID que enviamos
          horariosPorDia: horariosPorDia,
          estado: "activo",
          motivo: motivo || "",
          createdAt: response.data.createdAt,
          updatedAt: response.data.updatedAt,
        }

        setEvents((prev) => [...prev, newEvent])

        setAlert({ open: true, type: 'success', message: "Programación creada correctamente" })
      }
    } catch (error) {
      console.error("=== ERROR DETALLADO ===")
      console.error("Error completo:", error)
      console.error("Status:", error.response?.status)
      console.error("Status Text:", error.response?.statusText)
      console.error("Respuesta del servidor:", error.response?.data)
      console.error("Headers de respuesta:", error.response?.headers)
      console.error("Config de la request:", error.config)

      const errorMessage = error.response?.data?.message || error.message || "Error desconocido"

      setAlert({ open: true, type: 'error', message: `Error al ${isEditing ? "actualizar" : "crear"} la programación: ${errorMessage}` })
    } finally {
      setScheduleModalOpen(false)
      setEditScheduleData(null)
      setIsEditing(false)
    }
  }

  const handleToggleStatus = async (programacionId) => {
    try {
      const programacion = events.find((e) => e._id === programacionId)
      if (!programacion) return

      const nuevoEstado = programacion.estado === "activo" ? "cancelado" : "activo"

      await axios.patch(`http://localhost:3000/api/programacion_de_profesores/${programacionId}/estado`, {
        estado: nuevoEstado,
      })

      setEvents((prevEvents) => prevEvents.map((e) => (e._id === programacionId ? { ...e, estado: nuevoEstado } : e)))

      // Si reactivamos la programación, reactivar también sus clases asociadas (de cancelada -> programada)
      let clasesReactivadas = 0
      if (nuevoEstado === "activo") {
        try {
          const clasesResponse = await axios.get("http://localhost:3000/api/programacion_de_clases")
          const clases = Array.isArray(clasesResponse.data) ? clasesResponse.data : []
          const clasesAsociadas = clases.filter((clase) => {
            const prog = clase.programacionProfesor
            const progId = typeof prog === "object" && prog !== null ? (prog._id || prog.id) : prog
            const profesor = typeof prog === "object" && prog !== null ? prog.profesor : null
            const profesorId = typeof profesor === "object" && profesor !== null ? (profesor._id || profesor.id) : profesor
            const coincideProg = String(progId || "") === String(programacionId)
            const coincideProfesor = String(profesorId || "") === String(programacion.profesor || "")
            return (coincideProg || coincideProfesor) && clase.estado === "cancelada"
          })

          await Promise.all(
            clasesAsociadas.map(async (clase) => {
              try {
                await axios.patch(`http://localhost:3000/api/programacion_de_clases/${clase._id || clase.id}/estado`, {
                  estado: "programada",
                  motivo: "Reactivada por cambio de estado de programación del profesor",
                })
                clasesReactivadas += 1
              } catch (e) {
                console.error("No se pudo reactivar la clase:", clase?._id || clase?.id, e)
              }
            })
          )
        } catch (e) {
          console.error("Error al reactivar clases asociadas:", e)
        }
      }

      setAlert({
        open: true,
        type: 'success',
        message:
          nuevoEstado === "activo"
            ? `Estado actualizado a activo correctamente${clasesReactivadas > 0 ? `. Clases reactivadas: ${clasesReactivadas}` : ''}`
            : "Estado actualizado a cancelado correctamente",
      })
    } catch (error) {
      console.error("Error updating status:", error)
      setAlert({ open: true, type: 'error', message: "Error al actualizar el estado" })
    }
  }

  // Filtrar profesores sin programación activa para el modal de creación
  const profesoresSinProgramacion = isEditing ? profesores : profesores.filter(profesor => {
    // Si el profesor está seleccionado en el modal actual, lo mantenemos en la lista
    if (editScheduleData?.profesorId === profesor.id) {
      return true;
    }
    // Si no está seleccionado, verificamos que no tenga una programación activa
    return !events.some(event => {
      const eventProfesorId = String(event.profesor).trim()
      return eventProfesorId === String(profesor.id).trim() && event.estado === "activo"
    })
  })

  const handleCloseScheduleModal = () => {
    setScheduleModalOpen(false)
    setEditScheduleData(null)
    setIsEditing(false)
    // Reiniciar cualquier otro estado relacionado con el modal si es necesario
  }

  const renderCancelDialog = () => (
    <Dialog
      open={cancelDialogOpen}
      onClose={() => setCancelDialogOpen(false)}
      maxWidth="sm"
      fullWidth
      disableEscapeKeyDown
      closeAfterTransition
      slotProps={{
        backdrop: {
          onClick: () => {}
        }
      }}
      PaperProps={{
        sx: {
          borderRadius: "12px",
          boxShadow: "0 4px 20px rgba(0, 0, 0, 0.08)",
          overflow: "hidden",
        },
      }}
    >
      <Box
        sx={{
          bgcolor: "#f44336",
          color: "white",
          p: 2,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <Typography variant="h6" sx={{ fontWeight: 600 }}>
          Cancelar Programación
        </Typography>
      </Box>
      <Box sx={{ p: 3 }}>
        <Typography variant="body1" sx={{ mb: 3 }}>
          ¿Está seguro que desea cancelar la programación del profesor <strong>{eventToCancel?.profesor}</strong>?
        </Typography>
        <TextField
          label="Motivo de cancelación"
          fullWidth
          multiline
          rows={3}
          value={cancelMotivo}
          onChange={(e) => setCancelMotivo(e.target.value)}
          sx={{ mb: 3 }}
          required
        />
        <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 1 }}>
          <Button
            onClick={() => setCancelDialogOpen(false)}
            variant="outlined"
            sx={{
              borderRadius: "8px",
              textTransform: "none",
              fontWeight: 500,
              px: 3,
              borderColor: "rgba(0, 0, 0, 0.12)",
            }}
          >
            Cancelar
          </Button>
          <Button
            onClick={handleConfirmCancel}
            variant="contained"
            color="error"
            disableElevation
            sx={{
              borderRadius: "8px",
              textTransform: "none",
              fontWeight: 500,
              px: 3,
            }}
          >
            Confirmar Cancelación
          </Button>
        </Box>
      </Box>
    </Dialog>
  )

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", height: "400px" }}>
        <Typography>Cargando programaciones...</Typography>
      </Box>
    )
  }

  return (
    <Box sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
      <GenericList
        title="Programación de Profesores"
        data={rows}
        columns={columns}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onCancel={handleCancel}
        onCreate={isProfesor ? null : handleCreate}
        onView={handleView}
        showEditButton={!isProfesor}
        showDeleteButton={!isProfesor}
        showCancelButton={!isProfesor}
        showViewButton={true}
      />

      <Dialog
        open={detailModalOpen}
        onClose={() => setDetailModalOpen(false)}
        maxWidth="md"
        fullWidth
        disableEscapeKeyDown
        closeAfterTransition
        slotProps={{
          backdrop: {
            onClick: () => {}
          }
        }}
        PaperProps={{
          sx: {
            borderRadius: "12px",
            boxShadow: "0 4px 20px rgba(0, 0, 0, 0.08)",
            overflow: "hidden",
          },
        }}
      >
        <Box
          sx={{
            bgcolor: "#0455a2",
            color: "white",
            p: 2,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Typography variant="h6" sx={{ fontWeight: 600 }}>
            Detalle de Programación
          </Typography>
          <IconButton onClick={() => setDetailModalOpen(false)} sx={{ color: "white" }}>
            <CloseIcon />
          </IconButton>
        </Box>

        <DialogContent sx={{ p: 3 }}>
          {selectedEvent && (
            <Grid container spacing={3}>
              {/* Información del profesor */}
              <Grid item xs={12} md={6}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
                  <Box
                    sx={{
                      width: 12,
                      height: 12,
                      borderRadius: "50%",
                      bgcolor: selectedEvent.color || "#0455a2",
                    }}
                  />
                  <PersonIcon sx={{ color: selectedEvent.color || "#0455a2" }} />
                  <Typography variant="h6" sx={{ fontWeight: 600 }}>
                    {selectedEvent.profesor}
                  </Typography>
                </Box>
                <Typography variant="body1" sx={{ mb: 1 }}>
                  <strong>Especialidad:</strong> {selectedEvent.especialidad}
                </Typography>
                <Typography variant="body1" sx={{ mb: 1 }}>
                  <strong>Estado:</strong>{" "}
                  {selectedEvent.estado === "activo" ? (
                    <Chip label="Activo" color="success" size="small" />
                  ) : (
                    <Chip label="Cancelado" color="error" size="small" />
                  )}
                </Typography>
                <Typography variant="body1" sx={{ mb: 1 }}>
                  <strong>Motivo/Observaciones:</strong> {selectedEvent.motivo || "Sin observaciones"}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  <strong>Fecha de Creación:</strong> {selectedEvent.fechaCreacion ? new Date(selectedEvent.fechaCreacion).toLocaleDateString("es-ES") : "N/A"}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  <strong>Última Actualización:</strong> {selectedEvent.fechaActualizacion ? new Date(selectedEvent.fechaActualizacion).toLocaleDateString("es-ES") : "N/A"}
                </Typography>
              </Grid>

              {/* Horarios por día */}
              <Grid item xs={12} md={6}>
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 2, color: "#0455a2" }}>
                  Horarios Configurados
                </Typography>
                {selectedEvent.horariosPorDia && selectedEvent.horariosPorDia.length > 0 ? (
                  <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                    {selectedEvent.horariosPorDia.map((horario, index) => (
                      <Box key={index} sx={{ 
                        p: 2, 
                        border: "1px solid #e0e0e0", 
                        borderRadius: 2,
                        bgcolor: "#f8f9fa",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center"
                      }}>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                          <Chip 
                            label={dayNames[horario.dia]} 
                            size="small" 
                            color="primary" 
                            sx={{ fontWeight: 500, minWidth: "80px" }}
                          />
                        </Box>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                          <TimeIcon sx={{ fontSize: 16, color: "text.secondary" }} />
                          <Typography variant="body2" sx={{ fontWeight: 500 }}>
                            {horario.horaInicio} - {horario.horaFin}
                          </Typography>
                        </Box>
                      </Box>
                    ))}
                  </Box>
                ) : (
                  <Typography color="text.secondary">
                    No hay horarios configurados
                  </Typography>
                )}
              </Grid>
            </Grid>
          )}
        </DialogContent>

        <Box sx={{ p: 2, display: "flex", justifyContent: "flex-end", bgcolor: "#f9f9f9" }}>
          <Button
            onClick={() => setDetailModalOpen(false)}
            variant="contained"
            disableElevation
            sx={{
              backgroundColor: "#0455a2",
              borderRadius: "8px",
              textTransform: "none",
              fontWeight: 500,
              px: 3,
              "&:hover": {
                backgroundColor: "#033b70",
              },
            }}
          >
            Cerrar
          </Button>
        </Box>
      </Dialog>

      <ScheduleModal
        isOpen={scheduleModalOpen}
        onClose={handleCloseScheduleModal}
        onSubmit={handleScheduleSubmit}
        profesores={profesoresSinProgramacion}
        defaultProfesorId={editScheduleData?.profesorId}
        defaultHorariosPorDia={editScheduleData?.horariosPorDia}
        defaultMotivo={editScheduleData?.motivo}
        defaultEstado={editScheduleData?.estado}
        isEditing={isEditing}
      />

      <ConfirmationDialog
        open={confirmDialogOpen}
        title="Confirmar Eliminación"
        content={`¿Está seguro que desea eliminar la programación del profesor ${eventToDelete?.profesor}?`}
        onConfirm={handleConfirmDelete}
        onClose={() => setConfirmDialogOpen(false)}
        confirmButtonColor="#f44336"
        confirmButtonText="Eliminar"
        disableEscapeKeyDown
        closeAfterTransition
        slotProps={{
          backdrop: {
            onClick: () => {}
          }
        }}
      />

      {renderCancelDialog()}

      <AlertProvider alert={alert} onClose={() => setAlert({ ...alert, open: false })} />
    </Box>
  )
}

export default ProgramacionProfesores
