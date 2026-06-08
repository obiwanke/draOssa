import app from './app';
import { iniciarJobs } from './jobs/reminder.job';
import { iniciarJobLimpiezaDatos } from './jobs/cleanup.job';

const PORT = Number(process.env.PORT) || 3000;

process.on('uncaughtException', (err: Error) => {
  console.error('🔥 ERROR NO CAPTURADO (uncaughtException):', err.message);
  console.error(err.stack);
});

process.on('unhandledRejection', (reason: any) => {
  console.error('🔥 PROMESA RECHAZADA NO MANEJADA (unhandledRejection):', reason);
});

iniciarJobs();
iniciarJobLimpiezaDatos();

app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Servidor backend corriendo en http://0.0.0.0:${PORT}`);
  console.log(`Verificar estado en: http://localhost:${PORT}/api/health`);
});
