import { NextResponse } from 'next/server'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET,POST,PATCH,DELETE,OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
}

export function jsonResponse(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: corsHeaders })
}

export function emptyResponse(status = 204) {
  return new NextResponse(null, { status, headers: corsHeaders })
}

export function internalErrorResponse() {
  return jsonResponse({ error: 'Error interno' }, 500)
}
