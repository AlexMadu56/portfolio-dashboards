# Análisis de abandono de clientes / Customer Churn Prediction

Dashboard web bilingüe (español/inglés) para explorar el abandono de clientes de telecomunicaciones. Resume comparaciones por segmento, cargos mensuales observados y los resultados de un modelo XGBoost; no ofrece puntuaciones individuales ni recomendaciones automáticas.

## Datos y procedencia

Se utiliza **Telco Customer Churn**, dataset de IBM distribuido en Kaggle por BlastChar ([ficha del dataset](https://www.kaggle.com/datasets/blastchar/telco-customer-churn), versión 1). La descripción general de IBM habla de una empresa ficticia de telecomunicaciones de California y un contexto del tercer trimestre (Q3). El archivo concreto utilizado tiene 7.043 clientes y 21 columnas originales, con variables demográficas, servicios, contrato, cargos, identificador y objetivo `Churn`.

La descripción ampliada de IBM Cognos también menciona `Satisfaction Score`, `Churn Score` y `CLTV`; esas variables no están en el CSV de 21 columnas y no se analizaron. `customerID` se excluye del modelado. No se incluye ni publica el CSV ni filas de clientes en este proyecto; la aplicación utiliza agregaciones JSON.

## Análisis y resultados

- Tasa global observada: 1.869 abandonos de 7.043 clientes (26,54 %).
- Se comparan tasas y denominadores por contrato, método de pago, servicio y otros segmentos. Son asociaciones observadas, no relaciones causales.
- `MonthlyCharges` promedia $74.44 entre quienes abandonaron y $61.27 entre quienes permanecieron. La suma de cargos mensuales asociados al grupo que abandonó es $139,130.85. **USD es solo una convención de presentación**: la fuente no confirma la moneda original. Esta suma no demuestra una pérdida financiera, ingresos futuros ni una cantidad recuperable.
- La calculadora económica es una simulación hipotética con supuestos editables; no mide el efecto de una campaña.

### Modelo y evaluación

Se entrenó `XGBClassifier` con preprocesamiento mediante `ColumnTransformer`: imputación mediana y `StandardScaler` para tres variables numéricas; imputación por categoría más frecuente y one-hot encoding para 16 variables categóricas. La partición fue estratificada 80/20 (5.634 train y 1.409 test). El conjunto de test contiene 374 abandonos y 1.035 clientes que permanecieron.

La configuración final registrada es `n_estimators=200`, `learning_rate=0.05`, `max_depth=2`, `min_child_weight=1`, `subsample=0.7`, `colsample_bytree=0.6`, `gamma=0.1`, `reg_alpha=0.01` y `reg_lambda=1`, con semilla 4983.

| Métrica en test | Resultado |
| --- | ---: |
| ROC-AUC | 0.847570 |
| PR-AUC | 0.646249 |

El umbral 0,31 se eligió maximizando F1 sobre predicciones out-of-fold del conjunto de entrenamiento; no se optimizó con test.

| Umbral | Precisión | Recall | F1 |
| ---: | ---: | ---: | ---: |
| 0,31 | 0.558185 | 0.756684 | 0.642452 |
| 0,50 | 0.658863 | 0.526738 | 0.585438 |

### SHAP

El notebook no había serializado el modelo. Para producir SHAP se reprodujo el XGBoost final, su preprocesamiento, los mejores parámetros guardados y el split estratificado con semilla 4983; las métricas de test se verifican contra los resultados del notebook antes de exportar. `TreeExplainer` calcula valores en la salida bruta del modelo sobre los 5.634 registros de entrenamiento transformados (46 variables). El JSON conserva importancias globales como media de |SHAP| y el dashboard incluye beeswarm ES/EN para temas claro y oscuro. No se exportan explicaciones por cliente. SHAP describe el comportamiento del modelo; no prueba causalidad ni representa probabilidades.

## Agregaciones reproducibles

El dashboard usa `src/data/customer-churn-aggregates.json`. Para regenerarlo se necesita el CSV descargado de Kaggle; no hace falta guardar ni versionar el dataset dentro del proyecto. La ruta se pasa como argumento, sin rutas locales fijadas en el código:

```bash
python -m venv .venv
source .venv/bin/activate
python -m pip install -r scripts/requirements-shap.txt
python scripts/generate_aggregates.py --dataset /ruta/al/CSV/Telco-Customer-Churn.csv
```

El script valida el tamaño y las columnas esperadas, calcula los grupos y cubos de filtros y escribe solo agregados. Conserva los resultados del modelo ya registrados en el JSON del dashboard; la regeneración de los resultados SHAP se hace por separado con el siguiente script.

## Reproducir SHAP

Con el mismo entorno Python y el CSV obtenido de Kaggle:

```bash
python scripts/generate_shap.py --dataset /ruta/al/CSV/Telco-Customer-Churn.csv
```

El script reentrena el modelo, detiene la ejecución si no coinciden las métricas de test y exporta `src/data/shap-global.json` y cuatro imágenes beeswarm a `src/assets/`. Las librerías están fijadas en `scripts/requirements-shap.txt`. Los metadatos de los gráficos ya incorporados registran Python 3.13.5; se verificó la reproducción también con Python 3.12.15. El modelo no se guarda ni se publican datos por cliente.

## Ejecutar el dashboard

Requiere Node.js compatible con Vite 8 (Node.js 22.12 o posterior) y npm. Para instalar dependencias desde el lockfile y arrancar en desarrollo:

```bash
npm ci
npm run dev
```

Vite muestra la dirección local en la terminal. Para compilar y revisar la versión de producción:

```bash
npm run build
npm run preview
```

El proyecto está en [GitHub](https://github.com/AlexMadu56/portfolio-dashboards). La configuración conserva `base: '/portfolio-dashboards/'` para una posible publicación como proyecto de GitHub Pages, pero Pages no está habilitado y el sitio no se ha desplegado.

## Estructura principal

- `src/main.js`, `src/style.css`: interfaz, traducciones, navegación, filtros y gráficos ECharts.
- `src/data/customer-churn-aggregates.json`: estadísticas agregadas y resultados del modelo.
- `src/data/shap-global.json`, `src/assets/shap-beeswarm-*.png`: importancias SHAP y visualizaciones.
- `scripts/generate_aggregates.py`: generación de agregaciones desde un CSV externo.
- `scripts/generate_shap.py`: reproducción del modelo y generación SHAP.

## Limitaciones

- El dataset es una instantánea descrita por IBM para Q3; no es una serie temporal y no permite inferir tendencias.
- Los contrastes por segmento y SHAP no prueban causalidad. No hay validación externa ni medición del efecto de campañas de retención.
- La moneda original de los cargos no está confirmada; los importes USD son una convención de visualización, sin conversión.
- Los resultados del modelo corresponden a una partición concreta de train/test y no demuestran rendimiento en otros periodos o poblaciones.
- El archivo llamado `telco_customer_churn.csv` en el proyecto fuente local es un contenedor Numbers/iWork, no el CSV legible utilizado por los scripts. Descarga el CSV desde Kaggle para reproducir los cálculos.
- El repositorio del dashboard está en GitHub; GitHub Pages no está habilitado y no se ha desplegado el sitio.
