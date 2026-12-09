-- VERDULERÍA TERÁN: diagnóstico de solo lectura del proyecto existente.
-- NO reinstalar el esquema ni insertar productos de prueba.
-- Las políticas de administración ya están aplicadas en el proyecto original.
select table_name,column_name,data_type from information_schema.columns
where table_schema='public' and table_name in ('productos','pedidos','profiles')
order by table_name,ordinal_position;
select tablename,policyname,roles,cmd from pg_policies
where schemaname='public' and tablename in ('productos','pedidos','profiles')
order by tablename,policyname;
