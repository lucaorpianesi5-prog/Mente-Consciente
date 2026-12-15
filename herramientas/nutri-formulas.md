# Fórmulas de la pestaña Datos (planillas de Nutri)

Acordadas con Luca el 13/12/2026. Van en "Template - Nutri" y en cada planilla de alumno. La app y el proxy leen los objetivos **por el título** ("Kcal óptimas"… con el valor debajo), así que no dependen de la fila.

Escritas para planillas en configuración regional de Argentina: separador `;` y **sin números con coma decimal** (1,55 se escribe 1550/1000), así sirven en cualquier configuración.

## Cambios de estructura (una sola vez por planilla)
1. Insertar **una fila debajo de la 10** (Hipertrofia). En la nueva: A11 `Recomposición`, B11 `No` (o `Sí`). Todo lo de abajo baja una fila (las fórmulas existentes se corren solas).
2. B9 (Deportes): lista desplegable (en el Template, B7 Sexo y B9 Deportes **vacíos**) `Sedentario, Ligero, Moderado, Intenso, Muy intenso`. B10 y B11: `Sí, No`.
3. A24 pasa a decir `Calorías objetivo` (antes "… para pérdida").

## Reglas
- TMB: Mifflin-St Jeor (10·peso + 6,25·altura − 5·edad + 5 hombre / −161 mujer).
- TDEE: TMB × 1,2 / 1,375 / 1,55 / 1,725 / 1,9 (vacío o fuera de la lista → objetivos en blanco).
- Déficit: según actual − deseado, máximo 1,5 kg/mes (385 kcal/día, 7700 kcal/kg), proporcional si falta menos. Recomposición: al menos −10 % del TDEE, solo si el deseado es igual o menor que el actual (o está vacío). Piso: nunca más de 20 % del TDEE, ni por debajo de la TMB, ni por debajo de **1200 kcal (mujeres) / 1500 (hombres)** (13/12); si el TDEE ya es menor que ese piso, sin déficit (come lo que gasta). Sin superávit.
- Proteína (g/kg de peso actual) por % de grasa — hombres <15 / 15–24 / ≥25, mujeres <23 / 23–31 / ≥32 → 2,2 / 2,0 / 1,8; sin % cargado → 2,0. Hipertrofia o Recomposición: +0,2 (tope 2,4). En el rango alto de grasa, si el deseado es menor que el actual, la proteína y el mínimo de grasas se calculan sobre el **peso deseado** (13/12).
- Grasas: 28 % de las kcal (25 % con recomposición), mínimo 0,7 g/kg.
- Carbohidratos: lo que sobra. Fibra: 35 fija.
- Promedio semanal: solo días sin comidas pendientes de macros, y que ya pasaron o tienen las 4 comidas cargadas (el día en curso a medio cargar no cuenta).
- Notas: proteína por comida = total ÷ 5 a total ÷ 3; CH pre = 22–30 % y post = 15–22 % del total (las proporciones del texto original de Luca), redondeado a 5 g.

## Celdas (después de insertar la fila 11)
| Celda | Fórmula |
|---|---|
| B21 (TMB) | `=IF(OR(B1="";B5="";B6="";AND(B7<>"Hombre";B7<>"Mujer"));"";ROUND(10*B1+625/100*B6-5*B5+IF(B7="Mujer";-161;5)))` |
| B22 (TDEE) | `=IF(B21="";"";LET(fact;SWITCH(B9;"Sedentario";1200;"Ligero";1375;"Moderado";1550;"Intenso";1725;"Muy intenso";1900;0);IF(fact=0;"";ROUND(B21*fact/1000))))` |
| B23 (Déficit) | `=IF(B22="";"";LET(dperd;IF(B3="";0;MIN(385;MAX(0;B1-B3)*7700/30));dtot;IF(AND(LEFT(LOWER(B11))="s";OR(B3="";B3<=B1));MAX(dperd;B22/10);dperd);piso;MAX(B21;IF(B7="Mujer";1200;1500));ROUND(MAX(0;MIN(dtot;B22/5;B22-piso)))))` |
| B24 (Calorías objetivo) | `=IF(B22="";"";B22-B23)` |
| C2 (Kcal óptimas) | `=B24` |
| D2 (Proteínas) | `=IF(C2="";"";LET(mujer;B7="Mujer";grasa;IF(B8>1;B8/100;B8);alto;AND(B8<>"";grasa>=IF(mujer;32;25)/100);pref;IF(AND(alto;B3<>"";B3<B1);B3;B1);pbase;IF(B8="";200;IF(grasa<IF(mujer;23;15)/100;220;IF(alto;180;200)));pextra;IF(OR(LEFT(LOWER(B10))="s";LEFT(LOWER(B11))="s");20;0);ROUND(pref*MIN(240;pbase+pextra)/100)))` |
| F2 (Grasas) | `=IF(C2="";"";LET(mujer;B7="Mujer";grasa;IF(B8>1;B8/100;B8);pref;IF(AND(B8<>"";grasa>=IF(mujer;32;25)/100;B3<>"";B3<B1);B3;B1);MAX(ROUND(C2*IF(LEFT(LOWER(B11))="s";25;28)/900);ROUND(pref*7/10))))` |
| E2 (Carbohidratos) | `=IF(C2="";"";MAX(0;ROUND((C2-D2*4-F2*9)/4)))` |
| G2 (Fibras) | `35` |
| E25 (notas) | `=IF(C2="";"";"• Proteína "&D2&" g: Repartir en 3-5 comidas ("&MROUND(D2/5;5)&"-"&MROUND(D2/3;5)&" g por comida). Incluí proteína en el desayuno y post-entreno"&CHAR(10)&"• CH "&E2&" g: Mayor parte alrededor del entrenamiento ("&MROUND(E2*22/100;5)&"-"&MROUND(E2*30/100;5)&" g pre + "&MROUND(E2*15/100;5)&"-"&MROUND(E2*22/100;5)&" g post, resto en comidas)"&CHAR(10)&"• Grasas "&F2&" g: Repartir, evitar comidas muy altas en grasas justo antes de entrenar.")` |
| C20 (Promedio semanal; copiar a D20:G20) | `=IFERROR(LET(ok;MAP(SEQUENCE(7);LAMBDA(i;LET(f;OFFSET(Track!$A$2;(i-1)*4;0);com;OFFSET(Track!$C$2;(i-1)*4;0;4;1);kc;OFFSET(Track!$D$2;(i-1)*4;0;4;1);IF(AND(SUMPRODUCT((com<>"")*(kc=""))=0;COUNT(kc)>0;OR(f<TODAY();COUNT(kc)=4));1;0))));SUMPRODUCT(C12:C18;ok)/SUM(ok));0)` |

**Seguridad (13/12):** sin Sexo (Hombre/Mujer), sin un nivel de Deportes de la lista, o sin peso/edad/altura, los objetivos quedan **en blanco** (nunca se calcula con un dato por defecto). Peso deseado vacío = sin déficit por peso. En el Template, Sexo y Deportes van **vacíos**.

## Resultados esperados (para chequear)
| Caso | TMB | TDEE | Déficit | Kcal | Prot | CH | Grasas |
|---|---|---|---|---|---|---|---|
| Hombre (82/82 kg, 30 a, 178 cm, H, 32 %, Moderado, Hipertrofia Sí, Recomp No) | 1788 | 2771 | 0 | 2771 | 164 | 335 | 86 |
| El mismo con Recomposición Sí | 1788 | 2771 | 277 | 2494 | 164 | 304 | 69 |
| Mujer 70→62 kg, 35 a, 163 cm, 30 %, Ligero | 1383 | 1902 | 380 | 1522 | 140 | 130 | 49 |
