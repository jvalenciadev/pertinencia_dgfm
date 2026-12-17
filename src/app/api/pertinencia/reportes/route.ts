import { NextResponse } from 'next/server';
import path from 'path';
import fs from 'fs';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const jsonPath = path.join(process.cwd(), 'src', 'data', 'reportes_pertinencia.json');
    if (!fs.existsSync(jsonPath)) {
      return NextResponse.json(
        { error: 'Archivo reportes_pertinencia.json no encontrado.' },
        { status: 404 }
      );
    }

    const raw = fs.readFileSync(jsonPath, 'utf-8');
    return new NextResponse(raw, {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store, no-cache, must-revalidate',
      },
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Error desconocido';
    return NextResponse.json(
      { error: 'Error al cargar datos estadísticos de pertinencia.', details: message },
      { status: 500 }
    );
  }
}
