-- Evita que dos turnos activos (no cancelados) se solapen en el tiempo,
-- sin importar la duración de cada servicio. Se resuelve a nivel de base
-- de datos con una exclusion constraint sobre rangos, en vez de a mano en
-- el código de la aplicación, para que sea atómico ante concurrencia real.
CREATE EXTENSION IF NOT EXISTS btree_gist;

ALTER TABLE "Appointment"
  ADD COLUMN "slotRange" tstzrange
  GENERATED ALWAYS AS (tstzrange("startAt", "endAt", '[)')) STORED;

ALTER TABLE "Appointment"
  ADD CONSTRAINT "no_overlapping_appointments"
  EXCLUDE USING gist ("slotRange" WITH &&)
  WHERE ("status" <> 'CANCELLED');
