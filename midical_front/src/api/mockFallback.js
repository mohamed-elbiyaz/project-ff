import fakeData from '../data/fakeData.json'

// Deep-clone JSON data into an in-memory store so offline CRUD actions work during the session
const store = JSON.parse(JSON.stringify(fakeData))

const ROLE_IDS = {
  admin: 1,
  doctor: 2,
  patient: 3,
  homecare: 4,
  laboratory: 5,
}

// Normalize strings for accent-insensitive and case-insensitive search (e.g. "fes" matches "Fès")
function normalizeText(value) {
  return String(value || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}

function matchesQuery(fields, query) {
  if (!query) return true
  const needle = normalizeText(query).trim()
  if (!needle) return true
  return fields.some((field) => normalizeText(field).includes(needle))
}

function parseBody(data) {
  if (!data) return {}
  if (typeof data === 'string') {
    try {
      return JSON.parse(data)
    } catch {
      return {}
    }
  }
  return data
}

function parsePathAndParams(config) {
  const rawUrl = config.url || ''
  const [rawPath, queryString] = rawUrl.split('?')

  // Strip baseURL prefix if present
  const path = rawPath.replace(/^\/api(?=\/|$)/, '') || '/'

  const params = { ...(config.params || {}) }
  if (queryString) {
    const searchParams = new URLSearchParams(queryString)
    for (const [key, value] of searchParams.entries()) {
      if (!(key in params)) params[key] = value
    }
  }

  return { path, params }
}

function nextId(list) {
  return list.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0) + 1
}

function getMockUserFromToken(config) {
  const authHeader = config.headers?.Authorization || config.headers?.authorization || ''
  const token = authHeader.replace(/^Bearer\s+/i, '') || localStorage.getItem('token') || ''

  if (token.startsWith('mock-token-')) {
    const id = Number(token.replace('mock-token-', ''))
    const found = store.users.find((u) => Number(u.id) === id)
    if (found) return found
  }

  try {
    const saved = localStorage.getItem('mock_user')
    if (saved) return JSON.parse(saved)
  } catch {
    // Ignore storage errors
  }

  return null
}

/**
 * Returns true if a 2xx response is actually an HTML SPA fallback (e.g. static host without backend API).
 */
export function isHtmlFallbackResponse(response) {
  if (!response) return false
  const contentType = String(response.headers?.['content-type'] || '').toLowerCase()
  if (contentType.includes('text/html')) return true
  if (typeof response.data === 'string' && response.data.trim().startsWith('<')) return true
  return false
}

/**
 * Returns true when the backend API is unreachable, offline, or not hosted (e.g. static Vercel deploy).
 * Preserves real Laravel validation (422), auth (401/403), and business JSON errors when backend is running.
 */
export function isBackendUnavailable(error) {
  if (!error) return false

  // Network error, connection refused, timeout, or server offline
  if (!error.response) return true

  const { status, data, headers } = error.response
  const contentType = String(headers?.['content-type'] || '').toLowerCase()
  const isJson = contentType.includes('application/json') && data && typeof data === 'object'

  // Gateway / proxy unreachable errors
  if (status === 502 || status === 503 || status === 504) return true

  // Static hosts (like Vercel) reject POST/PUT/DELETE to /api/* with 405 Method Not Allowed
  if (status === 405) return true

  // A running Laravel API always responds with JSON; HTML/empty/plain-text errors mean no backend API
  if (!isJson) return true

  // Missing route on backend or edge host JSON 404 error (e.g. Vercel NOT_FOUND)
  if (status === 404) {
    if (data?.error?.code) return true
    if (typeof data?.message === 'string' && /route .+ could not be found/i.test(data.message)) {
      return true
    }
  }

  return false
}

function buildResponse(config, data, status = 200) {
  return {
    data,
    status,
    statusText: 'OK (Fake JSON Fallback)',
    headers: { 'content-type': 'application/json', 'x-data-source': 'fake-json' },
    config,
  }
}

function buildError(config, status, data) {
  const err = new Error(data?.message || `Mock API Error (${status})`)
  err.response = {
    status,
    statusText: 'Mock Error',
    headers: { 'content-type': 'application/json', 'x-data-source': 'fake-json' },
    data,
    config,
  }
  err.config = config
  return err
}

/**
 * Resolves a failed backend request using local fakeData.json.
 * Returns an Axios-compatible response, or throws an Axios-compatible error (e.g. 404/401)
 * if the route matches but the requested record/credentials do not exist.
 * Returns null if the endpoint has no mock handler.
 */
export function resolveMockResponse(config) {
  const method = String(config.method || 'get').toLowerCase()
  const { path, params } = parsePathAndParams(config)
  const body = parseBody(config.data)

  // ── Public Endpoints ────────────────────────────────────
  if (method === 'get' && path === '/public/doctors') {
    let doctors = [...store.doctors]

    if (params.q) {
      doctors = doctors.filter((d) => matchesQuery([d.name, d.specialty, d.address, d.city], params.q))
    }
    if (params.city) {
      doctors = doctors.filter((d) => matchesQuery([d.address, d.city], params.city))
    }
    if (params.specialty) {
      doctors = doctors.filter((d) => matchesQuery([d.specialty], params.specialty))
    }

    return buildResponse(config, { doctors })
  }

  const doctorDetailMatch = path.match(/^\/public\/doctors\/(\d+)$/)
  if (method === 'get' && doctorDetailMatch) {
    const id = Number(doctorDetailMatch[1])
    const doctor = store.doctors.find((d) => Number(d.id) === id)
    if (!doctor) {
      throw buildError(config, 404, { message: 'Doctor not found.' })
    }
    return buildResponse(config, { doctor })
  }

  if (method === 'get' && path === '/public/homecares') {
    let providers = [...store.homecares]
    if (params.q) {
      providers = providers.filter((p) =>
        matchesQuery([p.name, p.address, p.city, p.service_area, p.description], params.q)
      )
    }
    return buildResponse(config, { providers })
  }

  if (method === 'get' && path === '/public/laboratories') {
    let laboratories = [...store.laboratories]
    if (params.q) {
      laboratories = laboratories.filter((l) =>
        matchesQuery([l.name, l.address, l.city, l.description], params.q)
      )
    }
    return buildResponse(config, { laboratories })
  }

  // ── Auth Endpoints (Offline Demo Mode) ──────────────────
  if (method === 'post' && path === '/login') {
    const email = String(body.email || '').trim().toLowerCase()
    const password = String(body.password || '')
    const account = (store.login_accounts || []).find(
      (acc) => acc.email.toLowerCase() === email && acc.password === password
    )
    if (!account) {
      throw buildError(config, 401, {
        message: 'Invalid demo credentials. Use an account from fakeData.json (e.g. patient@demo.test / password123).',
      })
    }
    const user = account.user
    try {
      localStorage.setItem('mock_user', JSON.stringify(user))
    } catch {
      // Ignore storage errors
    }
    return buildResponse(config, {
      access_token: `mock-token-${user.id}`,
      token_type: 'Bearer',
      user,
    })
  }

  if (method === 'post' && path === '/register') {
    const roleName = body.role || 'patient'
    const newUser = {
      id: nextId(store.users),
      name: body.name || 'Demo User',
      email: body.email || `user${Date.now()}@demo.test`,
      phone: body.phone || '',
      address: body.address || '',
      role: { id: ROLE_IDS[roleName] || 3, name: roleName },
    }
    store.users.push(newUser)
    store.login_accounts = store.login_accounts || []
    store.login_accounts.push({
      email: newUser.email,
      password: String(body.password || 'password123'),
      role: roleName,
      user: newUser,
    })
    try {
      localStorage.setItem('mock_user', JSON.stringify(newUser))
    } catch {
      // Ignore storage errors
    }
    return buildResponse(config, {
      access_token: `mock-token-${newUser.id}`,
      token_type: 'Bearer',
      user: newUser,
    }, 201)
  }

  if (method === 'get' && path === '/me') {
    const user = getMockUserFromToken(config)
    if (!user) {
      throw buildError(config, 401, { message: 'Unauthenticated.' })
    }
    return buildResponse(config, { user })
  }

  if (method === 'post' && path === '/logout') {
    try {
      localStorage.removeItem('mock_user')
    } catch {
      // Ignore storage errors
    }
    return buildResponse(config, { message: 'Logged out successfully' })
  }

  // ── Patient Dashboard Endpoints ─────────────────────────
  if (method === 'get' && path === '/patient/services') {
    return buildResponse(config, {
      doctors: store.services.filter((s) => s.type === 'doctor'),
      homecares: store.services.filter((s) => s.type === 'homecare'),
      labs: store.services.filter((s) => s.type === 'lab'),
    })
  }

  if (method === 'get' && path === '/patient/requests') {
    return buildResponse(config, {
      appointments: store.appointments,
      homecares: store.homecare_requests,
      lab_requests: store.lab_requests,
    })
  }

  if (method === 'post' && path === '/patient/appointments') {
    const doctorObj = store.doctors.find((d) => Number(d.id) === Number(body.doctor_id))
    const currentUser = getMockUserFromToken(config) || store.users.find((u) => u.role?.name === 'patient')
    const appointment = {
      id: nextId(store.appointments),
      patient_id: currentUser?.id || 301,
      doctor_id: Number(body.doctor_id),
      appointment_date: body.appointment_date,
      appointment_time: body.appointment_time,
      status: 'pending',
      notes: body.notes || '',
      patient: currentUser
        ? { id: currentUser.id, name: currentUser.name, email: currentUser.email, phone: currentUser.phone }
        : { id: 301, name: 'Patient Demo 1', email: 'patient@demo.test', phone: '+212 600 00 03 01' },
      doctor: doctorObj
        ? {
          id: doctorObj.id,
          name: doctorObj.name,
          address: doctorObj.address,
          phone: doctorObj.phone,
          doctor_profile: {
            specialty: doctorObj.specialty,
            bio: doctorObj.bio,
            consultation_fee: doctorObj.consultation_fee,
            available_from: doctorObj.available_from,
            available_to: doctorObj.available_to,
          },
        }
        : null,
    }
    store.appointments.unshift(appointment)
    return buildResponse(config, { message: 'Appointment booked', appointment }, 201)
  }

  if (method === 'post' && path === '/patient/homecare') {
    const provider = store.homecares.find((p) => Number(p.id) === Number(body.provider_id))
    const service = store.services.find((s) => Number(s.id) === Number(body.service_id))
    const requestItem = {
      id: nextId(store.homecare_requests),
      patient_id: getMockUserFromToken(config)?.id || 301,
      provider_id: Number(body.provider_id),
      service_id: Number(body.service_id),
      address: body.address || '',
      requested_date: body.requested_date,
      requested_time: body.requested_time,
      status: 'pending',
      notes: body.notes || '',
      provider: provider ? { id: provider.id, name: provider.name } : null,
      service: service ? { id: service.id, name: service.name, price: service.price } : null,
    }
    store.homecare_requests.unshift(requestItem)
    return buildResponse(config, { message: 'Home-care request created', request: requestItem }, 201)
  }

  if (method === 'post' && path === '/patient/lab') {
    const lab = store.laboratories.find((l) => Number(l.id) === Number(body.lab_id))
    const tests = (body.tests || []).map((serviceId, idx) => {
      const svc = store.services.find((s) => Number(s.id) === Number(serviceId))
      return {
        id: idx + 1,
        service_id: Number(serviceId),
        price_at_time: svc?.price || 0,
        service: svc ? { id: svc.id, name: svc.name } : { id: Number(serviceId), name: 'Lab Test' },
      }
    })
    const labReq = {
      id: nextId(store.lab_requests),
      patient_id: getMockUserFromToken(config)?.id || 301,
      lab_id: Number(body.lab_id),
      requested_date: new Date().toISOString().split('T')[0],
      status: 'pending',
      notes: body.notes || '',
      lab: lab ? { id: lab.id, name: lab.name } : null,
      tests,
    }
    store.lab_requests.unshift(labReq)
    return buildResponse(config, { message: 'Lab request created', request: labReq }, 201)
  }

  // ── Doctor Dashboard Endpoints ──────────────────────────
  if (method === 'get' && path === '/doctor/appointments') {
    return buildResponse(config, { appointments: store.appointments })
  }

  const docStatusMatch = path.match(/^\/doctor\/appointments\/(\d+)\/status$/)
  if ((method === 'put' || method === 'post') && docStatusMatch) {
    const id = Number(docStatusMatch[1])
    const appt = store.appointments.find((a) => Number(a.id) === id)
    if (appt) appt.status = body.status
    return buildResponse(config, { message: `Appointment status updated to ${body.status}`, appointment: appt })
  }

  if (method === 'get' && path === '/doctor/profile') {
    return buildResponse(config, { profile: store.profiles.doctor })
  }

  if (method === 'post' && path === '/doctor/profile') {
    store.profiles.doctor = { ...store.profiles.doctor, ...body }
    return buildResponse(config, { message: 'Doctor profile updated successfully', profile: store.profiles.doctor })
  }

  // ── Homecare Dashboard Endpoints ────────────────────────
  if (method === 'get' && path === '/homecare/requests') {
    return buildResponse(config, { requests: store.homecare_requests })
  }

  const hcStatusMatch = path.match(/^\/homecare\/requests\/(\d+)\/status$/)
  if ((method === 'put' || method === 'post') && hcStatusMatch) {
    const id = Number(hcStatusMatch[1])
    const req = store.homecare_requests.find((r) => Number(r.id) === id)
    if (req) req.status = body.status
    return buildResponse(config, { message: `Request status updated to ${body.status}`, request: req })
  }

  if (method === 'get' && path === '/homecare/services') {
    return buildResponse(config, { services: store.services.filter((s) => s.type === 'homecare') })
  }

  if (method === 'post' && path === '/homecare/services') {
    const service = {
      id: nextId(store.services),
      provider_id: 201,
      name: body.name,
      description: body.description || '',
      price: Number(body.price) || 0,
      type: 'homecare',
    }
    store.services.push(service)
    return buildResponse(config, { message: 'Service added successfully', service }, 201)
  }

  const hcServiceMatch = path.match(/^\/homecare\/services\/(\d+)$/)
  if (method === 'delete' && hcServiceMatch) {
    const id = Number(hcServiceMatch[1])
    store.services = store.services.filter((s) => Number(s.id) !== id)
    return buildResponse(config, { message: 'Service deleted successfully' })
  }

  if (method === 'get' && path === '/homecare/profile') {
    return buildResponse(config, { profile: store.profiles.homecare })
  }

  if (method === 'post' && path === '/homecare/profile') {
    store.profiles.homecare = { ...store.profiles.homecare, ...body }
    return buildResponse(config, { message: 'Home care profile updated successfully', profile: store.profiles.homecare })
  }

  // ── Laboratory Dashboard Endpoints ──────────────────────
  if (method === 'get' && path === '/lab/requests') {
    return buildResponse(config, { requests: store.lab_requests })
  }

  const labStatusMatch = path.match(/^\/lab\/requests\/(\d+)\/status$/)
  if ((method === 'post' || method === 'put') && labStatusMatch) {
    const id = Number(labStatusMatch[1])
    const req = store.lab_requests.find((r) => Number(r.id) === id)
    if (req) req.status = body.status
    return buildResponse(config, { message: `Request status updated to ${body.status}`, request: req })
  }

  if (method === 'get' && path === '/lab/tests') {
    return buildResponse(config, { tests: store.services.filter((s) => s.type === 'lab') })
  }

  if (method === 'post' && path === '/lab/tests') {
    const test = {
      id: nextId(store.services),
      provider_id: 101,
      name: body.name,
      description: body.description || '',
      price: Number(body.price) || 0,
      type: 'lab',
    }
    store.services.push(test)
    return buildResponse(config, { message: 'Lab test added successfully', test }, 201)
  }

  const labTestMatch = path.match(/^\/lab\/tests\/(\d+)$/)
  if (method === 'delete' && labTestMatch) {
    const id = Number(labTestMatch[1])
    store.services = store.services.filter((s) => Number(s.id) !== id)
    return buildResponse(config, { message: 'Lab test deleted successfully' })
  }

  if (method === 'get' && path === '/lab/profile') {
    return buildResponse(config, { profile: store.profiles.laboratory })
  }

  if (method === 'post' && path === '/lab/profile') {
    store.profiles.laboratory = { ...store.profiles.laboratory, ...body }
    return buildResponse(config, { message: 'Laboratory profile updated successfully', profile: store.profiles.laboratory })
  }

  // ── Admin Panel Endpoints ───────────────────────────────
  if (method === 'get' && path === '/admin/users') {
    return buildResponse(config, { data: store.users })
  }

  const adminUserMatch = path.match(/^\/admin\/users\/(\d+)$/)
  if (method === 'delete' && adminUserMatch) {
    const id = Number(adminUserMatch[1])
    store.users = store.users.filter((u) => Number(u.id) !== id)
    return buildResponse(config, { message: 'User deleted' })
  }

  if (method === 'get' && path === '/admin/services') {
    return buildResponse(config, { data: store.services })
  }

  const adminServiceMatch = path.match(/^\/admin\/services\/(\d+)$/)
  if (method === 'delete' && adminServiceMatch) {
    const id = Number(adminServiceMatch[1])
    store.services = store.services.filter((s) => Number(s.id) !== id)
    return buildResponse(config, { message: 'Service deleted' })
  }

  return null
}
