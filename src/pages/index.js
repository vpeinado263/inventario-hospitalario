import Head from 'next/head';
import styles from '@/styles/Home.module.css';
import CrudApp from '@/components/templates/CrudApp';

export default function Home() {
  return (
    <>
      <Head>
        <title>Inventario de turno | Enfermería</title>
        <meta
          name="description"
          content="Registro digital de insumos faltantes por turno para el servicio de enfermería."
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/nurshing.ico" />
      </Head>

      <div className={styles.fade}>
        <CrudApp />
      </div>
    </>
  );
}
