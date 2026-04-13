import { testConnection } from './src/config/db.js';

async function main() {
    console.log('🔍 Probando conexión a la base de datos...');
    const success = await testConnection();
    if (success) {
        console.log('✅ Conexión exitosa');
        process.exit(0);
    } else {
        console.log('❌ Error en la conexión');
        process.exit(1);
    }
}

main().catch(console.error);