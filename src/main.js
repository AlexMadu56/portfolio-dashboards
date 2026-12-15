import './style.css'
import * as echarts from 'echarts/core'
import { BarChart, HeatmapChart, PieChart } from 'echarts/charts'
import {
  GridComponent,
  LegendComponent,
  MarkLineComponent,
  TooltipComponent,
  VisualMapComponent,
} from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'
import dashboardData from './data/customer-churn-aggregates.json'
import shapGlobal from './data/shap-global.json'
import shapBeeswarmEsLight from './assets/shap-beeswarm-es-light.png'
import shapBeeswarmEsDark from './assets/shap-beeswarm-es-dark.png'
import shapBeeswarmEnLight from './assets/shap-beeswarm-en-light.png'
import shapBeeswarmEnDark from './assets/shap-beeswarm-en-dark.png'

echarts.use([
  BarChart,
  HeatmapChart,
  PieChart,
  GridComponent,
  LegendComponent,
  MarkLineComponent,
  TooltipComponent,
  VisualMapComponent,
  CanvasRenderer,
])

const copy = {
  es: {
    skip: 'Saltar al contenido', brand: 'ANÁLISIS DE CLIENTES', menu: 'Menú',
    closeNavigation: 'Cerrar navegación', projectName: 'Análisis de abandono de clientes',
    metaDescription: 'Dashboard interactivo sobre el abandono de clientes de telecomunicaciones, con comparaciones por segmento, análisis del modelo y escenarios hipotéticos.',
    primaryNavigation: 'Navegación principal', executiveSummary: 'Resumen ejecutivo',
    navOverview: 'Resumen', navChurn: 'Abandono', navImpact: 'Impacto económico',
    navInsights: 'Explorar', navDrivers: 'Factores', navPredictive: 'Modelo',
    navTechnical: 'Método y datos', langLabel: 'Idioma', themeLabel: 'Tema',
    themeToDark: 'Activar tema oscuro', themeToLight: 'Activar tema claro',
    titleEyebrow: 'AMG · ANALÍTICA DE CLIENTES',
    heroTitle: 'Abandono observado por contrato y cliente.',
    overviewSummary: 'Indicadores y comparaciones del conjunto analizado.',
    churnedTenureLabel: 'Abandonaron', retainedTenureLabel: 'Permanecieron',
    heroDescription: 'Una lectura empresarial de quienes permanecen, quienes se marchan y las características asociadas a cada grupo.',
    datasetSource: 'IBM Telco Churn · Kaggle · 7.043 registros',
    kpiCustomers: 'Clientes analizados', kpiChurnRate: 'Tasa de abandono',
    kpiChurners: 'Clientes que abandonaron',
    kpiTenureGap: 'Diferencia de antigüedad media',
    kpiTenureGapNote: 'Quienes permanecieron tenían más antigüedad media.',
    avgChurnCharge: 'Cargo mensual medio · abandonaron',
    avgRetainedCharge: 'Cargo mensual medio · permanecieron',
    kpiChargeConvention: 'USD por convención; moneda original no confirmada.',
    overviewSegmentsTitle: 'Segmentos con tasas observadas más altas',
    overviewSegmentsText: 'Muestra abandonos/total. Cheque electrónico es un método específico; compara los cuatro en Abandono.',
    contractRateDescription: 'Tasa por contrato; cada fila muestra abandonos y clientes del grupo.',
    contractAssociationShort: 'Asociación observada · no causal',
    sectionChurnEyebrow: '01 · EL PROBLEMA',
    sectionChurnTitle: 'El abandono no se distribuye igual entre todos los clientes.',
    sectionChurnIntro: 'Las comparaciones muestran dónde se observan tasas mayores. El recuento aporta el contexto del tamaño de cada grupo.',
    distributionTitle: 'Qué ocurrió con los clientes',
    distributionText: 'Distribución del estado registrado en el dataset.',
    contractTitle: 'Tasa de abandono por contrato',
    internetTitle: 'Tasa de abandono por servicio de Internet',
    paymentTitle: 'Tasa de abandono por método de pago',
    tenureTitle: 'Antigüedad de los clientes',
    tenureText: 'Clientes por tramo de antigüedad y estado de abandono.',
    churners: 'Abandonaron', retained: 'Permanecieron', customers: 'Clientes',
    churnRate: 'Tasa de abandono', churnCount: 'Abandonos',
    sectionImpactEyebrow: '02 · DIMENSIÓN ECONÓMICA',
    sectionImpactTitle: 'Cargos observados no equivalen a pérdida demostrada.',
    sectionImpactIntro: 'La fuente no confirma la moneda original. Los importes se muestran en USD por convención, sin conversión.',
    observedMonthlyCharges: 'Suma observada de cargos mensuales por cliente',
    churnGroupCharges: 'Cargos mensuales asociados a clientes que abandonaron',
    churnChargeDescription: 'Suma observada de MonthlyCharges en 1.869 registros con abandono; no es una pérdida financiera demostrada ni una cantidad recuperable. USD es solo una convención de presentación.',
    chargesByStatusTitle: 'Cargo mensual medio por grupo',
    chargesDistributionTitle: 'Distribución de cargos mensuales',
    chargesDistributionText: 'Tramos por cliente; no representa ingresos de un mismo periodo contable.',
    observedLabel: 'OBSERVADO EN EL DATASET',
    scenarioTitle: 'Explorador de escenarios hipotéticos',
    scenarioText: 'Prueba supuestos sobre el grupo histórico que abandonó. El resultado es una simulación, no una previsión ni el efecto medido de una campaña.',
    retainedHypothesis: 'Porcentaje hipotético retenido',
    monthsHypothesis: 'Meses preservados supuestos',
    marginHypothesis: 'Margen estimado',
    contactCostHypothesis: 'Coste por cliente contactado',
    contactedAssumption: 'Clientes contactados en este escenario',
    scenarioBase: 'Simulación sobre los 1.869 registros históricos con abandono; los cargos observados son solo una base hipotética, no ingresos comprobados.',
    scenarioGross: 'Contribución hipotética preservada',
    scenarioCampaignCost: 'Coste hipotético de contacto',
    scenarioNet: 'Resultado neto simulado',
    scenarioDisclaimer: 'Supone cargos constantes durante los meses indicados, margen y tasa retenida definidos por el usuario. No mide eficacia de retención ni representa ingresos comprobados. Importes mostrados en USD por convención; moneda original no confirmada.',
    scenarioNeedInputs: 'Introduce los cuatro supuestos para calcular el escenario.',
    scenarioAssumption: 'SIMULACIÓN · NO ES UN RESULTADO OBSERVADO',
    amountUnit: 'USD', monthsUnit: 'meses',
    sectionInsightsEyebrow: '03 · EXPLORACIÓN',
    sectionInsightsTitle: 'Explora segmentos sin perder de vista el denominador.',
    sectionInsightsIntro: 'Selecciona una dimensión y un valor. Los importes se muestran en USD por convención; la moneda original no está confirmada.',
    filterDimension: 'Filtrar por dimensión', filterValue: 'Valor del segmento',
    breakdownDimension: 'Comparar dentro del segmento por',
    allCustomers: 'Todos los clientes', resetFilters: 'Restablecer',
    filterScope: 'Se aplica un filtro de segmento cada vez; no se generan perfiles individuales.',
    selectedCustomers: 'Clientes en selección', selectedChurnRate: 'Tasa en selección',
    selectedMeanCharge: 'Cargo mensual medio', selectedMeanTenure: 'Antigüedad media',
    filteredBreakdownTitle: 'Tasa de abandono por segmento',
    filteredTenureTitle: 'Antigüedad dentro de la selección',
    filteredChargesTitle: 'Cargos dentro de la selección',
    sectionDriversEyebrow: '04 · INTERPRETABILIDAD',
    sectionDriversTitle: 'Características asociadas a las predicciones del modelo.',
    sectionDriversIntro: 'SHAP resume cómo las variables desplazan la salida del modelo en el conjunto de entrenamiento; no demuestra causas.',
    shapImportanceTitle: 'Importancia global de variables',
    shapImportanceText: '15 más influyentes de 46 variables transformadas · media de |SHAP|.',
    shapBeeswarmTitle: 'Distribución global de valores SHAP',
    shapBeeswarmAlt: 'Gráfico beeswarm SHAP global para el modelo XGBoost',
    shapImportanceTooltip: 'Media del valor absoluto SHAP', overallRate: 'Tasa general',
    shapInterpretation: 'Cada punto representa un registro de entrenamiento. SHAP positivo desplaza la salida del modelo hacia churn y negativo la reduce; el color indica valores bajos o altos de la variable. No son probabilidades ni efectos causales.',
    shapReproduction: 'El modelo se volvió a entrenar con la partición estratificada 80/20, semilla 4983 registrada en la búsqueda del notebook, el preprocesamiento y los mejores parámetros guardados. Las métricas de test coinciden con el notebook. Versiones usadas: XGBoost 3.1.2, scikit-learn 1.6.1 y SHAP 0.52.0; el entorno especificado originalmente usa versiones anteriores.',
    paymentObservationNote: 'El cheque electrónico presenta la tasa observada más alta de estos cuatro métodos. Es una asociación, no una causa, y no se generaliza a transferencias bancarias ni tarjetas de crédito automáticas. La línea discontinua marca la tasa general.',
    associationLabel: 'ASOCIACIÓN PREDICTIVA · NO CAUSAL',
    sectionPredictiveEyebrow: '05 · MODELO',
    sectionPredictiveTitle: 'El umbral cambia a quién se señala para revisión.',
    sectionPredictiveIntro: 'XGBoost estima un orden de riesgo; el umbral lo convierte en una clasificación. Un umbral menor detectó más abandonos en test, a costa de más falsos positivos.',
    rocAuc: 'ROC-AUC', prAuc: 'PR-AUC',
    thresholdCompareTitle: 'Métricas de test por umbral',
    confusion031Title: 'Test · umbral 0,31', confusion050Title: 'Test · umbral 0,50',
    actualRetained: 'Real: permanecieron', actualChurned: 'Real: abandonaron',
    predictedRetained: 'Predicho: permanecen', predictedChurned: 'Predicho: abandonan',
    precision: 'Precisión', recall: 'Recall', f1: 'F1',
    thresholdSelectionNote: 'El 0,31 se eligió maximizando F1 en predicciones out-of-fold de entrenamiento, no optimizando el test. Test: 1.409 registros, 374 abandonos y 1.035 clientes que permanecieron.',
    noIndividualScores: 'No hay puntuaciones individuales disponibles. El dashboard no identifica ni simula el riesgo de clientes concretos.',
    sectionTechnicalEyebrow: '06 · DOCUMENTACIÓN',
    sectionTechnicalTitle: 'Cómo se construyó el análisis.',
    sectionTechnicalIntro: 'Resumen técnico del origen, el tratamiento y los límites del modelo.',
    technicalDataset: 'Dataset y variables', technicalPreparation: 'Limpieza y preparación',
    technicalTraining: 'Entrenamiento y validación', technicalEvaluation: 'Evaluación y umbral',
    technicalShap: 'Interpretabilidad y limitaciones',
    datasetDetails: 'Fuente: IBM Telco Customer Churn, distribuido en Kaggle por BlastChar (versión 1). La descripción general de IBM habla de una empresa ficticia de telecomunicaciones de California y del tercer trimestre (Q3). El archivo CSV concreto usado aquí tiene 7.043 filas y 21 columnas: variables demográficas, servicios, contrato, cargos, identificador y objetivo Churn. customerID se excluyó del modelado; quedan 19 predictores y Churn. Las variables Satisfaction Score, Churn Score y CLTV mencionadas en la descripción ampliada de IBM Cognos no están en este CSV y no se analizaron.',
    dataFileWarning: 'El archivo llamado telco_customer_churn.csv del proyecto original no es un CSV importable: es un contenedor Numbers/iWork. Este dashboard utiliza JSON agregado y no distribuye filas ni identificadores.',
    preparationDetails: 'Hay 11 valores vacíos en TotalCharges (0,16 %), todos de clientes con tenure 0 y Churn = No. El pipeline convierte la columna a numérica; imputa medianas y escala variables numéricas, imputa la categoría más frecuente y aplica one-hot encoding a las categóricas.',
    trainingDetails: 'Se utilizó una partición estratificada 80/20 (5.634 / 1.409 registros). La comparación inicial utilizó validación estratificada repetida de cinco folds por tres repeticiones. La búsqueda de XGBoost evaluó 50 combinaciones con cinco folds.',
    evaluationDetails: 'El umbral 0,31 se escogió con predicciones out-of-fold de train y criterio F1. Precisión, recall, F1 y matrices corresponden al test reservado; los recuentos de las matrices se reconstruyen a partir de los soportes y métricas del notebook.',
    shapDetails: 'Como el modelo entrenado no estaba serializado, se reprodujo el XGBoost final con el split estratificado 80/20, semilla 4983 verificada contra las métricas de test, el mismo preprocesamiento y los mejores parámetros del notebook. SHAP TreeExplainer se calculó sobre los 5.634 registros de entrenamiento transformados (46 variables tras one-hot encoding). Se exportaron solo promedios globales y gráficos; no se guardaron valores por cliente. Los valores SHAP describen la salida del modelo, no causalidad. No hay validación externa, evidencia de efecto de campañas ni serie temporal.',
    dataDictionary: 'Diccionario de variables', dataField: 'Variable', dataMeaning: 'Descripción',
    resourceTitle: 'Recursos del proyecto', sourceDataset: 'Fuente de datos en Kaggle',
    originalRepository: 'Repositorio del proyecto original',
    dashboardRepository: 'Repositorio del dashboard en GitHub',
    technicalCase: 'Ficha técnica integrada en esta página',
    footerText: 'Analítica de clientes · AMG',
    dimensionTenure: 'Antigüedad', dimensionContract: 'Contrato',
    dimensionInternet: 'Servicio de Internet', dimensionPayment: 'Método de pago',
    dimensionMonthlyCharge: 'Tramo de cargo mensual',
    dimensionOnlineSecurity: 'Seguridad online', dimensionOnlineBackup: 'Copia de seguridad online',
    dimensionDeviceProtection: 'Protección de dispositivo', dimensionTechSupport: 'Soporte técnico',
    dimensionStreamingTV: 'Streaming TV', dimensionStreamingMovies: 'Streaming de películas',
    categoryMonthToMonth: 'Mes a mes', categoryOneYear: 'Un año', categoryTwoYear: 'Dos años',
    categoryFiber: 'Fibra óptica', categoryDsl: 'DSL', categoryNo: 'No', categoryYes: 'Sí',
    categoryNoInternetService: 'Sin servicio de Internet', categoryNoPhone: 'Sin servicio telefónico',
    categoryElectronicCheck: 'Cheque electrónico', categoryMailedCheck: 'Cheque por correo',
    categoryBankTransfer: 'Transferencia bancaria (automática)', categoryCreditCard: 'Tarjeta de crédito (automática)',
    chartCustomersAxis: 'Clientes', chartPercentAxis: 'Tasa de abandono',
    chartActualAxis: 'Estado real', chartPredictedAxis: 'Clasificación del modelo',
    shapValueAxis: 'Media del valor absoluto SHAP',
    customerIdDescription: 'Identificador único, excluido del modelo.',
    genderDescription: 'Género registrado.',
    seniorCitizenDescription: 'Indicador de cliente sénior (0/1).',
    partnerDescription: 'Si el cliente tiene pareja.',
    dependentsDescription: 'Si tiene personas dependientes.',
    tenureDescription: 'Antigüedad del cliente en meses.',
    phoneDescription: 'Si tiene servicio telefónico.',
    multipleLinesDescription: 'Líneas múltiples; incluye sin servicio telefónico.',
    internetDescription: 'DSL, fibra óptica o sin Internet.',
    onlineSecurityDescription: 'Seguridad online; incluye sin servicio de Internet.',
    onlineBackupDescription: 'Copia de seguridad; incluye sin servicio de Internet.',
    deviceProtectionDescription: 'Protección del dispositivo; incluye sin Internet.',
    techSupportDescription: 'Soporte técnico; incluye sin servicio de Internet.',
    streamingTVDescription: 'Servicio de streaming de TV.',
    streamingMoviesDescription: 'Servicio de streaming de películas.',
    contractDescription: 'Contrato mes a mes, de uno o dos años.',
    paperlessDescription: 'Facturación sin papel.',
    paymentDescription: 'Método de pago registrado.',
    monthlyChargesDescription: 'Cargo mensual registrado; la fuente no confirma la moneda original. Se muestra en USD por convención.',
    totalChargesDescription: 'Cargos acumulados; no representa un importe mensual. La moneda original no está confirmada; USD es solo una convención de presentación.',
    churnDescription: 'Si el cliente abandonó el servicio.',
  },
  en: {
    skip: 'Skip to content', brand: 'CUSTOMER ANALYTICS', menu: 'Menu',
    closeNavigation: 'Close navigation', projectName: 'Customer Churn Prediction',
    metaDescription: 'Interactive dashboard about telecommunications customer churn, with segment comparisons, model analysis and hypothetical scenarios.',
    primaryNavigation: 'Primary navigation', executiveSummary: 'Executive summary',
    navOverview: 'Overview', navChurn: 'Churn', navImpact: 'Business impact',
    navInsights: 'Explore', navDrivers: 'Drivers', navPredictive: 'Model',
    navTechnical: 'Method & Data', langLabel: 'Language', themeLabel: 'Theme',
    themeToDark: 'Switch to dark theme', themeToLight: 'Switch to light theme',
    titleEyebrow: 'AMG · CUSTOMER ANALYTICS',
    heroTitle: 'Observed churn by contract and customer.',
    overviewSummary: 'Key indicators and comparisons from this dataset.',
    churnedTenureLabel: 'Churned', retainedTenureLabel: 'Retained',
    heroDescription: 'A business-focused view of customers who stay, those who leave, and the characteristics associated with each group.',
    datasetSource: 'IBM Telco Churn · Kaggle · 7,043 records',
    kpiCustomers: 'Customers analysed', kpiChurnRate: 'Churn rate',
    kpiChurners: 'Customers who churned',
    kpiTenureGap: 'Average tenure difference',
    kpiTenureGapNote: 'Customers who stayed had longer average tenure.',
    avgChurnCharge: 'Average monthly charge · churned',
    avgRetainedCharge: 'Average monthly charge · retained',
    kpiChargeConvention: 'USD by convention; original currency unconfirmed.',
    overviewSegmentsTitle: 'Segments with higher observed churn rates',
    overviewSegmentsText: 'Shows churners/total. Electronic check is one method; compare all four in Churn.',
    contractRateDescription: 'Rate by contract; each row shows churners and customers in the group.',
    contractAssociationShort: 'Observed association · not causal',
    sectionChurnEyebrow: '01 · THE PROBLEM',
    sectionChurnTitle: 'Churn is not evenly distributed across customers.',
    sectionChurnIntro: 'These comparisons show where higher rates are observed. Counts provide context for segment size.',
    distributionTitle: 'What happened to customers',
    distributionText: 'Distribution of the status recorded in the dataset.',
    contractTitle: 'Churn rate by contract',
    internetTitle: 'Churn rate by Internet service',
    paymentTitle: 'Churn rate by payment method',
    tenureTitle: 'Customer tenure',
    tenureText: 'Customer counts by tenure band and churn status.',
    churners: 'Churned', retained: 'Retained', customers: 'Customers',
    churnRate: 'Churn rate', churnCount: 'Churners',
    sectionImpactEyebrow: '02 · BUSINESS IMPACT',
    sectionImpactTitle: 'Observed charges are not proven losses.',
    sectionImpactIntro: 'The source does not confirm the original currency. Amounts are shown in USD by convention, without conversion.',
    observedMonthlyCharges: 'Observed sum of customer monthly charges',
    churnGroupCharges: 'Monthly charges associated with customers who churned',
    churnChargeDescription: 'Observed sum of MonthlyCharges across 1,869 churn records; it is not a demonstrated financial loss or a recoverable amount. USD is only a display convention.',
    chargesByStatusTitle: 'Average monthly charge by group',
    chargesDistributionTitle: 'Monthly charge distribution',
    chargesDistributionText: 'Customer charge bands; this is not revenue from a shared accounting period.',
    observedLabel: 'OBSERVED IN DATASET',
    scenarioTitle: 'Hypothetical scenario explorer',
    scenarioText: 'Test assumptions against the historical churn group. This is a simulation, not a forecast or measured campaign effect.',
    retainedHypothesis: 'Hypothetical share retained',
    monthsHypothesis: 'Assumed months preserved',
    marginHypothesis: 'Estimated margin',
    contactCostHypothesis: 'Cost per customer contacted',
    contactedAssumption: 'Customers contacted in this scenario',
    scenarioBase: 'Simulation over the 1,869 historical churn records; observed charges are only a hypothetical baseline, not verified revenue.',
    scenarioGross: 'Hypothetical contribution preserved',
    scenarioCampaignCost: 'Hypothetical contact cost',
    scenarioNet: 'Simulated net result',
    scenarioDisclaimer: 'Assumes constant charges over the selected months and uses the user-entered margin and retained share. It does not measure retention effectiveness or represent verified revenue. Amounts use USD by convention; original currency is unconfirmed.',
    scenarioNeedInputs: 'Enter all four assumptions to calculate the scenario.',
    scenarioAssumption: 'SIMULATION · NOT AN OBSERVED RESULT',
    amountUnit: 'USD', monthsUnit: 'months',
    sectionInsightsEyebrow: '03 · EXPLORATION',
    sectionInsightsTitle: 'Explore segments without losing sight of the denominator.',
    sectionInsightsIntro: 'Choose a dimension and value. Amounts are shown in USD by convention; the original currency is unconfirmed.',
    filterDimension: 'Filter by dimension', filterValue: 'Segment value',
    breakdownDimension: 'Compare within segment by',
    allCustomers: 'All customers', resetFilters: 'Reset',
    filterScope: 'One segment filter is applied at a time; no individual profiles are generated.',
    selectedCustomers: 'Customers in selection', selectedChurnRate: 'Selection churn rate',
    selectedMeanCharge: 'Average monthly charge', selectedMeanTenure: 'Average tenure',
    filteredBreakdownTitle: 'Churn rate by segment',
    filteredTenureTitle: 'Tenure within selection',
    filteredChargesTitle: 'Charges within selection',
    sectionDriversEyebrow: '04 · INTERPRETABILITY',
    sectionDriversTitle: 'Features associated with the model’s predictions.',
    sectionDriversIntro: 'SHAP summarizes how features shift model output across the training set; it does not demonstrate causes.',
    shapImportanceTitle: 'Global feature importance',
    shapImportanceText: 'Top 15 of 46 transformed features · mean |SHAP|.',
    shapBeeswarmTitle: 'Global SHAP value distribution',
    shapBeeswarmAlt: 'Global SHAP beeswarm plot for the XGBoost model',
    shapImportanceTooltip: 'Mean absolute SHAP value', overallRate: 'Overall rate',
    shapInterpretation: 'Each dot represents a training record. Positive SHAP shifts model output toward churn and negative SHAP lowers it; colour indicates low or high feature values. These are not probabilities or causal effects.',
    shapReproduction: 'The model was retrained using the notebook’s stratified 80/20 split, seed 4983 recorded in the search output, preprocessing, and stored best parameters. Test metrics match the notebook. Versions used: XGBoost 3.1.2, scikit-learn 1.6.1, and SHAP 0.52.0; the original requirements specify older versions.',
    paymentObservationNote: 'Electronic check has the highest observed rate among these four methods. This is an association, not a cause, and it does not generalize to automatic bank transfers or credit cards. The dashed line marks the overall rate.',
    associationLabel: 'PREDICTIVE ASSOCIATION · NOT CAUSAL',
    sectionPredictiveEyebrow: '05 · MODEL',
    sectionPredictiveTitle: 'The threshold changes who is flagged for review.',
    sectionPredictiveIntro: 'XGBoost estimates a risk ranking; the threshold turns it into a classification. A lower threshold detected more churners in test, with more false positives.',
    rocAuc: 'ROC-AUC', prAuc: 'PR-AUC',
    thresholdCompareTitle: 'Test metrics by threshold',
    confusion031Title: 'Test · threshold 0.31', confusion050Title: 'Test · threshold 0.50',
    actualRetained: 'Actual: retained', actualChurned: 'Actual: churned',
    predictedRetained: 'Predicted: retained', predictedChurned: 'Predicted: churned',
    precision: 'Precision', recall: 'Recall', f1: 'F1',
    thresholdSelectionNote: 'The 0.31 threshold was selected by maximizing F1 on out-of-fold training predictions, not by optimizing test. Test: 1,409 records, 374 churners and 1,035 retained customers.',
    noIndividualScores: 'Individual scores are unavailable. This dashboard does not identify or simulate risk for specific customers.',
    sectionTechnicalEyebrow: '06 · DOCUMENTATION',
    sectionTechnicalTitle: 'How the analysis was built.',
    sectionTechnicalIntro: 'A technical summary of the source, preparation and model limitations.',
    technicalDataset: 'Dataset and variables', technicalPreparation: 'Cleaning and preparation',
    technicalTraining: 'Training and validation', technicalEvaluation: 'Evaluation and threshold',
    technicalShap: 'Interpretability and limitations',
    datasetDetails: 'Source: IBM Telco Customer Churn, distributed on Kaggle by BlastChar (version 1). IBM’s general description refers to a fictional California telecommunications company and the third quarter (Q3). The specific CSV used here has 7,043 rows and 21 columns: demographic, service, contract, charge, identifier and Churn target fields. customerID was excluded from modelling, leaving 19 predictors and Churn. Satisfaction Score, Churn Score and CLTV mentioned in the expanded IBM Cognos description are not in this CSV and were not analysed.',
    dataFileWarning: 'The file named telco_customer_churn.csv in the original project is not an importable CSV; it is a Numbers/iWork container. This dashboard uses aggregate JSON and does not distribute rows or identifiers.',
    preparationDetails: 'There are 11 blank TotalCharges values (0.16%), all for customers with tenure 0 and Churn = No. The pipeline converts the column to numeric; imputes and scales numeric variables, imputes the most frequent category and one-hot encodes categorical variables.',
    trainingDetails: 'A stratified 80/20 split was used (5,634 / 1,409 records). Initial model comparison used repeated stratified five-fold validation, three repetitions. The XGBoost search evaluated 50 combinations with five folds.',
    evaluationDetails: 'The 0.31 threshold was selected using out-of-fold training predictions and F1. Precision, recall, F1 and confusion counts refer to the reserved test set; confusion counts are reconstructed from notebook supports and metrics.',
    shapDetails: 'Because the trained model was not serialized, the final XGBoost model was reproduced with the stratified 80/20 split, seed 4983 verified against test metrics, the same preprocessing, and the notebook’s best parameters. SHAP TreeExplainer was calculated on the 5,634 transformed training records (46 features after one-hot encoding). Only global means and plots were exported; no per-customer values were saved. SHAP describes model output, not causality. There is no external validation, campaign-effect evidence, or time series.',
    dataDictionary: 'Variable dictionary', dataField: 'Variable', dataMeaning: 'Description',
    resourceTitle: 'Project resources', sourceDataset: 'Kaggle data source',
    originalRepository: 'Original project repository',         dashboardRepository: 'Dashboard repository on GitHub',
    technicalCase: 'Technical summary on this page', footerText: 'Customer analytics · AMG',
    dimensionTenure: 'Tenure', dimensionContract: 'Contract',
    dimensionInternet: 'Internet service', dimensionPayment: 'Payment method',
    dimensionMonthlyCharge: 'Monthly charge band',
    dimensionOnlineSecurity: 'Online security', dimensionOnlineBackup: 'Online backup',
    dimensionDeviceProtection: 'Device protection', dimensionTechSupport: 'Technical support',
    dimensionStreamingTV: 'Streaming TV', dimensionStreamingMovies: 'Movie streaming',
    categoryMonthToMonth: 'Month-to-month', categoryOneYear: 'One year', categoryTwoYear: 'Two year',
    categoryFiber: 'Fiber optic', categoryDsl: 'DSL', categoryNo: 'No', categoryYes: 'Yes',
    categoryNoInternetService: 'No internet service', categoryNoPhone: 'No phone service',
    categoryElectronicCheck: 'Electronic check', categoryMailedCheck: 'Mailed check',
    categoryBankTransfer: 'Bank transfer (automatic)', categoryCreditCard: 'Credit card (automatic)',
    chartCustomersAxis: 'Customers', chartPercentAxis: 'Churn rate',
    chartActualAxis: 'Actual status', chartPredictedAxis: 'Model classification',
    shapValueAxis: 'Mean absolute SHAP value',
    customerIdDescription: 'Unique identifier, excluded from the model.',
    genderDescription: 'Recorded gender.',
    seniorCitizenDescription: 'Senior-customer indicator (0/1).',
    partnerDescription: 'Whether the customer has a partner.',
    dependentsDescription: 'Whether the customer has dependents.',
    tenureDescription: 'Customer tenure in months.',
    phoneDescription: 'Whether the customer has phone service.',
    multipleLinesDescription: 'Multiple-line service; includes no phone service.',
    internetDescription: 'DSL, fiber optic or no Internet.',
    onlineSecurityDescription: 'Online security; includes no Internet service.',
    onlineBackupDescription: 'Online backup; includes no Internet service.',
    deviceProtectionDescription: 'Device protection; includes no Internet service.',
    techSupportDescription: 'Technical support; includes no Internet service.',
    streamingTVDescription: 'TV streaming service.',
    streamingMoviesDescription: 'Movie streaming service.',
    contractDescription: 'Month-to-month, one-year or two-year contract.',
    paperlessDescription: 'Paperless billing.',
    paymentDescription: 'Recorded payment method.',
    monthlyChargesDescription: 'Monthly charge recorded per customer; the source does not confirm the original currency. Displayed in USD by convention.',
    totalChargesDescription: 'Cumulative charges, not a monthly amount. Original currency is unconfirmed; USD is only a display convention.',
    churnDescription: 'Whether the customer left the service.',
  },
}

const dimensionKeys = {
  tenureBand: 'dimensionTenure',
  contract: 'dimensionContract',
  internetService: 'dimensionInternet',
  paymentMethod: 'dimensionPayment',
  monthlyChargeBand: 'dimensionMonthlyCharge',
  onlineSecurity: 'dimensionOnlineSecurity',
  onlineBackup: 'dimensionOnlineBackup',
  deviceProtection: 'dimensionDeviceProtection',
  techSupport: 'dimensionTechSupport',
  streamingTV: 'dimensionStreamingTV',
  streamingMovies: 'dimensionStreamingMovies',
}

const categoryKeys = {
  'Month-to-month': 'categoryMonthToMonth',
  'One year': 'categoryOneYear',
  'Two year': 'categoryTwoYear',
  'Fiber optic': 'categoryFiber',
  DSL: 'categoryDsl',
  No: 'categoryNo',
  Yes: 'categoryYes',
  'No internet service': 'categoryNoInternetService',
  'No phone service': 'categoryNoPhone',
  'Electronic check': 'categoryElectronicCheck',
  'Mailed check': 'categoryMailedCheck',
  'Bank transfer (automatic)': 'categoryBankTransfer',
  'Credit card (automatic)': 'categoryCreditCard',
  '<30': '$0–$29.99',
  '30-49.99': '$30.00–$49.99',
  '50-69.99': '$50.00–$69.99',
  '70-89.99': '$70.00–$89.99',
  '90+': '$90.00+',
  '0-6': '0–6',
  '7-12': '7–12',
  '13-24': '13–24',
  '25-48': '25–48',
  '49-72': '49–72',
}

const variableDescriptions = [
  ['customerID', 'customerIdDescription'], ['gender', 'genderDescription'],
  ['SeniorCitizen', 'seniorCitizenDescription'], ['Partner', 'partnerDescription'],
  ['Dependents', 'dependentsDescription'], ['tenure', 'tenureDescription'],
  ['PhoneService', 'phoneDescription'], ['MultipleLines', 'multipleLinesDescription'],
  ['InternetService', 'internetDescription'], ['OnlineSecurity', 'onlineSecurityDescription'],
  ['OnlineBackup', 'onlineBackupDescription'], ['DeviceProtection', 'deviceProtectionDescription'],
  ['TechSupport', 'techSupportDescription'], ['StreamingTV', 'streamingTVDescription'],
  ['StreamingMovies', 'streamingMoviesDescription'], ['Contract', 'contractDescription'],
  ['PaperlessBilling', 'paperlessDescription'], ['PaymentMethod', 'paymentDescription'],
  ['MonthlyCharges', 'monthlyChargesDescription'], ['TotalCharges', 'totalChargesDescription'],
  ['Churn', 'churnDescription'],
]

const filterDimensions = Object.keys(dimensionKeys)
const root = document.querySelector('#app')
if (!root) throw new Error('Dashboard root element #app was not found.')

let language = localStorage.getItem('amg-churn-language') === 'en' ? 'en' : 'es'
let theme = localStorage.getItem('amg-churn-theme') === 'dark' ? 'dark' : 'light'
const charts = new Map()

root.innerHTML = `
  <a class="skip-link" href="#main" data-copy="skip"></a>
  <div class="app-shell">
    <aside class="sidebar" id="sidebar">
      <a class="sidebar-brand" href="#overview" aria-label="AMG">
        <span class="brand-mark">AMG</span><span class="sidebar-brand-label" data-copy="brand"></span>
      </a>
      <nav class="sidebar-nav" id="primary-navigation" data-copy-aria="primaryNavigation">
        <a class="sidebar-link" href="#overview" data-view="overview"><span class="nav-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="11" width="7" height="10" rx="1"/><rect x="3" y="13" width="7" height="8" rx="1"/></svg></span><span data-copy="navOverview"></span></a>
        <a class="sidebar-link" href="#churn" data-view="churn"><span class="nav-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 19v-1.5A3.5 3.5 0 0 1 7.5 14h2a3.5 3.5 0 0 1 3.5 3.5V19"/><circle cx="8.5" cy="8" r="3"/><path d="M16 11h5m-2.5-2.5L21 11l-2.5 2.5M16 19h5"/></svg></span><span data-copy="navChurn"></span></a>
        <a class="sidebar-link" href="#impact" data-view="impact"><span class="nav-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 19V5m0 14h17"/><path d="m7 15 4-4 3 2 6-7"/><path d="M17 6h3v3"/></svg></span><span data-copy="navImpact"></span></a>
        <a class="sidebar-link" href="#insights" data-view="insights"><span class="nav-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 5h16l-6.5 7.5V19l-3 1v-7.5L4 5Z"/></svg></span><span data-copy="navInsights"></span></a>
        <a class="sidebar-link" href="#drivers" data-view="drivers"><span class="nav-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 3v18M5 8h5m4 8h5"/><path d="M7.5 5.5 5 8l2.5 2.5m9-5L19 8l-2.5 2.5m-2 3L17 16l-2.5 2.5"/></svg></span><span data-copy="navDrivers"></span></a>
        <a class="sidebar-link" href="#predictive" data-view="predictive"><span class="nav-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 4v5m8 3h-5"/></svg></span><span data-copy="navPredictive"></span></a>
        <a class="sidebar-link" href="#technical" data-view="technical"><span class="nav-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v5h5M9 13h6m-6 4h6"/></svg></span><span data-copy="navTechnical"></span></a>
      </nav>
      <div class="sidebar-footer"><span class="sidebar-status-dot" aria-hidden="true"></span><span data-copy="datasetSource"></span></div>
    </aside>
    <button class="sidebar-backdrop" id="sidebar-backdrop" type="button" data-copy-aria="closeNavigation"></button>
    <div class="app-main">
      <header class="topbar">
        <button class="menu-toggle" id="menu-toggle" type="button" aria-expanded="false" aria-controls="sidebar" data-copy="menu" data-copy-aria="menu"></button>
        <div class="topbar-title"><strong data-copy="projectName"></strong><span class="topbar-divider" aria-hidden="true"></span><span id="current-view-title"></span></div>
        <div class="header-controls">
          <div class="language-switch" role="group" data-copy-aria="langLabel">
            <button type="button" data-language="es" aria-pressed="false">ES</button><span aria-hidden="true">/</span>
            <button type="button" data-language="en" aria-pressed="false">EN</button>
          </div>
          <button class="theme-toggle" id="theme-toggle" type="button" aria-pressed="false"><span class="theme-icon" aria-hidden="true"></span><span data-copy="themeLabel"></span></button>
        </div>
      </header>
      <main class="workspace-content" id="main">
        <section class="view view--overview" id="overview" data-view-panel="overview" aria-labelledby="overview-heading">
          <div class="view-heading view-heading--overview">
            <div><p class="eyebrow" data-copy="titleEyebrow"></p><h1 id="overview-heading" data-copy="heroTitle"></h1><p class="view-subtitle" data-copy="overviewSummary"></p></div>
          </div>
          <div class="overview-kpis">
            <article class="overview-kpi"><span class="kpi-label" data-copy="kpiCustomers"></span><strong id="overview-customers"></strong><span class="kpi-footnote" data-copy="datasetSource"></span></article>
            <article class="overview-kpi overview-kpi--accent"><span class="kpi-label" data-copy="kpiChurnRate"></span><strong id="overview-rate"></strong><span class="kpi-footnote" id="overview-churners"></span></article>
            <article class="overview-kpi"><span class="kpi-label" data-copy="selectedMeanCharge"></span><div class="overview-compare"><span><span data-copy="churnedTenureLabel"></span><strong id="overview-churn-charge"></strong></span><span><span data-copy="retainedTenureLabel"></span><strong id="overview-retained-charge"></strong></span></div><span class="kpi-footnote" data-copy="kpiChargeConvention"></span></article>
            <article class="overview-kpi"><span class="kpi-label" data-copy="selectedMeanTenure"></span><div class="overview-compare"><span><span data-copy="churnedTenureLabel"></span><strong id="overview-churn-tenure"></strong></span><span><span data-copy="retainedTenureLabel"></span><strong id="overview-retained-tenure"></strong></span></div></article>
          </div>
          <div class="overview-grid overview-grid--executive">
            <article class="chart-panel overview-panel overview-panel--contract">
              <div class="panel-heading panel-heading--overview">
                <div><h2 data-copy="contractTitle"></h2><p data-copy="contractRateDescription"></p></div>
                <span class="association-chip" data-copy="contractAssociationShort"></span>
              </div>
              <div class="chart chart--overview-main" id="contract-churn"></div>
            </article>
            <article class="chart-panel overview-panel overview-panel--secondary">
              <div class="panel-heading"><div><h2 data-copy="distributionTitle"></h2><p data-copy="distributionText"></p></div></div>
              <div class="chart chart--overview-secondary" id="churn-distribution"></div>
            </article>
            <article class="chart-panel overview-panel overview-panel--secondary">
              <div class="panel-heading"><div><h2 data-copy="overviewSegmentsTitle"></h2><p data-copy="overviewSegmentsText"></p></div></div>
              <div class="chart chart--overview-secondary" id="overview-segments"></div>
            </article>
          </div>
        </section>
        <section class="view" id="churn" data-view-panel="churn" aria-labelledby="churn-heading" hidden>
          <div class="view-heading"><p class="section-label" data-copy="sectionChurnEyebrow"></p><h1 id="churn-heading" data-copy="sectionChurnTitle"></h1><p class="view-subtitle" data-copy="sectionChurnIntro"></p></div>
          <div class="chart-grid chart-grid--two">
            <article class="chart-panel"><div class="panel-heading"><div><h2 data-copy="internetTitle"></h2></div></div><div class="chart chart--medium" id="internet-churn"></div></article>
            <article class="chart-panel"><div class="panel-heading"><div><h2 data-copy="paymentTitle"></h2><p data-copy="paymentObservationNote"></p></div></div><div class="chart chart--medium" id="payment-churn"></div></article>
            <article class="chart-panel chart-panel--wide"><div class="panel-heading"><div><h2 data-copy="tenureTitle"></h2><p data-copy="tenureText"></p></div></div><div class="chart chart--medium" id="tenure-distribution"></div></article>
          </div>
        </section>
        <section class="view" id="impact" data-view-panel="impact" aria-labelledby="impact-heading" hidden>
          <div class="view-heading"><p class="section-label" data-copy="sectionImpactEyebrow"></p><h1 id="impact-heading" data-copy="sectionImpactTitle"></h1><p class="view-subtitle" data-copy="sectionImpactIntro"></p></div>
          <div class="impact-summary">
            <article class="impact-observation"><span class="status-tag" data-copy="observedLabel"></span><span class="kpi-label" data-copy="observedMonthlyCharges"></span><strong id="impact-total-charges"></strong><span class="kpi-label" data-copy="churnGroupCharges"></span><strong class="impact-figure" id="impact-churn-charges"></strong><p data-copy="churnChargeDescription"></p></article>
            <div class="impact-charts">
              <article class="chart-panel"><div class="panel-heading"><div><h2 data-copy="chargesByStatusTitle"></h2></div></div><div class="chart chart--small" id="charge-means"></div></article>
              <article class="chart-panel"><div class="panel-heading"><div><h2 data-copy="chargesDistributionTitle"></h2><p data-copy="chargesDistributionText"></p></div></div><div class="chart chart--small" id="charge-distribution"></div></article>
            </div>
          </div>
          <article class="scenario-panel">
            <div class="scenario-heading"><div><span class="status-tag status-tag--scenario" data-copy="scenarioAssumption"></span><h2 data-copy="scenarioTitle"></h2><p data-copy="scenarioText"></p></div></div>
            <form class="scenario-form" id="scenario-form">
              <label><span data-copy="retainedHypothesis"></span><span class="input-unit">%</span><input id="assumption-retained" type="number" min="0" max="100" step="1" inputmode="decimal" required></label>
              <label><span data-copy="monthsHypothesis"></span><span class="input-unit" data-copy="monthsUnit"></span><input id="assumption-months" type="number" min="1" step="1" inputmode="numeric" required></label>
              <label><span data-copy="marginHypothesis"></span><span class="input-unit">%</span><input id="assumption-margin" type="number" min="0" max="100" step="1" inputmode="decimal" required></label>
              <label><span data-copy="contactCostHypothesis"></span><span class="input-unit" data-copy="amountUnit"></span><input id="assumption-cost" type="number" min="0" step="0.01" inputmode="decimal" required></label>
            </form>
            <div class="scenario-base"><span data-copy="contactedAssumption"></span><strong id="scenario-contact-count"></strong><p data-copy="scenarioBase"></p></div>
            <p class="scenario-feedback" id="scenario-feedback" aria-live="polite"></p>
            <div class="scenario-results" aria-live="polite">
              <div><span data-copy="scenarioGross"></span><strong id="scenario-gross">—</strong></div>
              <div><span data-copy="scenarioCampaignCost"></span><strong id="scenario-cost">—</strong></div>
              <div class="scenario-net"><span data-copy="scenarioNet"></span><strong id="scenario-net">—</strong></div>
            </div>
            <p class="scenario-disclaimer" data-copy="scenarioDisclaimer"></p>
          </article>
        </section>
        <section class="view" id="insights" data-view-panel="insights" aria-labelledby="insights-heading" hidden>
          <div class="view-heading"><p class="section-label" data-copy="sectionInsightsEyebrow"></p><h1 id="insights-heading" data-copy="sectionInsightsTitle"></h1><p class="view-subtitle" data-copy="sectionInsightsIntro"></p></div>
          <div class="filter-panel">
            <label><span data-copy="filterDimension"></span><select id="filter-dimension"></select></label>
            <label><span data-copy="filterValue"></span><select id="filter-value"></select></label>
            <label><span data-copy="breakdownDimension"></span><select id="breakdown-dimension"></select></label>
            <button class="button button--secondary" type="button" id="reset-filters" data-copy="resetFilters"></button>
            <p class="filter-scope" data-copy="filterScope"></p>
          </div>
          <div class="kpi-grid kpi-grid--four">
            <article class="kpi-card"><span class="kpi-label" data-copy="selectedCustomers"></span><strong id="insight-customers"></strong></article>
            <article class="kpi-card kpi-card--accent"><span class="kpi-label" data-copy="selectedChurnRate"></span><strong id="insight-rate"></strong></article>
            <article class="kpi-card"><span class="kpi-label" data-copy="selectedMeanCharge"></span><strong id="insight-charge"></strong><span class="kpi-footnote" data-copy="kpiChargeConvention"></span></article>
            <article class="kpi-card"><span class="kpi-label" data-copy="selectedMeanTenure"></span><strong id="insight-tenure"></strong></article>
          </div>
          <div class="chart-grid chart-grid--two">
            <article class="chart-panel chart-panel--wide"><div class="panel-heading"><div><h2 data-copy="filteredBreakdownTitle"></h2></div></div><div class="chart chart--medium" id="insight-breakdown-chart"></div></article>
            <article class="chart-panel"><div class="panel-heading"><div><h2 data-copy="filteredTenureTitle"></h2></div></div><div class="chart chart--medium" id="insight-tenure-chart"></div></article>
            <article class="chart-panel"><div class="panel-heading"><div><h2 data-copy="filteredChargesTitle"></h2></div></div><div class="chart chart--medium" id="insight-charges-chart"></div></article>
          </div>
        </section>
        <section class="view view--drivers" id="drivers" data-view-panel="drivers" aria-labelledby="drivers-heading" hidden>
          <div class="view-heading"><p class="section-label" data-copy="sectionDriversEyebrow"></p><h1 id="drivers-heading" data-copy="sectionDriversTitle"></h1><p class="view-subtitle" data-copy="sectionDriversIntro"></p></div>
          <div class="drivers-grid">
            <article class="chart-panel drivers-importance">
              <div class="panel-heading"><div><h2 data-copy="shapImportanceTitle"></h2><p data-copy="shapImportanceText"></p></div></div>
              <div class="chart chart--drivers" id="shap-importance"></div>
            </article>
            <article class="chart-panel drivers-beeswarm">
              <div class="panel-heading"><div><h2 data-copy="shapBeeswarmTitle"></h2></div></div>
              <img class="shap-beeswarm" id="shap-beeswarm" alt="" />
            </article>
          </div>
          <p class="association-note"><strong data-copy="associationLabel"></strong><span data-copy="shapInterpretation"></span></p>
          <p class="method-note" data-copy="shapReproduction"></p>
        </section>
        <section class="view" id="predictive" data-view-panel="predictive" aria-labelledby="predictive-heading" hidden>
          <div class="view-heading"><p class="section-label" data-copy="sectionPredictiveEyebrow"></p><h1 id="predictive-heading" data-copy="sectionPredictiveTitle"></h1><p class="view-subtitle" data-copy="sectionPredictiveIntro"></p></div>
          <div class="model-summary"><div class="model-metric"><span data-copy="rocAuc"></span><strong id="model-roc-auc"></strong></div><div class="model-metric"><span data-copy="prAuc"></span><strong id="model-pr-auc"></strong></div><p data-copy="noIndividualScores"></p></div>
          <article class="chart-panel"><div class="panel-heading"><div><h2 data-copy="thresholdCompareTitle"></h2></div></div><div class="chart chart--small" id="threshold-metrics"></div></article>
          <div class="confusion-grid">
            <article class="chart-panel"><div class="panel-heading"><div><h2 data-copy="confusion031Title"></h2></div></div><div class="chart chart--matrix" id="confusion-031"></div></article>
            <article class="chart-panel"><div class="panel-heading"><div><h2 data-copy="confusion050Title"></h2></div></div><div class="chart chart--matrix" id="confusion-050"></div></article>
          </div>
          <p class="method-note" data-copy="thresholdSelectionNote"></p>
        </section>
        <section class="view" id="technical" data-view-panel="technical" aria-labelledby="technical-heading" hidden>
          <div class="view-heading"><p class="section-label" data-copy="sectionTechnicalEyebrow"></p><h1 id="technical-heading" data-copy="sectionTechnicalTitle"></h1><p class="view-subtitle" data-copy="sectionTechnicalIntro"></p></div>
          <div class="technical-accordions">
            <details><summary data-copy="technicalDataset"></summary><p data-copy="datasetDetails"></p><p data-copy="dataFileWarning"></p><div class="table-wrap"><table class="data-table"><thead><tr><th data-copy="dataField"></th><th data-copy="dataMeaning"></th></tr></thead><tbody id="data-dictionary"></tbody></table></div></details>
            <details><summary data-copy="technicalPreparation"></summary><p data-copy="preparationDetails"></p></details>
            <details><summary data-copy="technicalTraining"></summary><p data-copy="trainingDetails"></p></details>
            <details><summary data-copy="technicalEvaluation"></summary><p data-copy="evaluationDetails"></p></details>
            <details><summary data-copy="technicalShap"></summary><p data-copy="shapDetails"></p><p data-copy="shapReproduction"></p></details>
          </div>
          <div class="resources">
            <h2 data-copy="resourceTitle"></h2>
            <a href="https://www.kaggle.com/datasets/blastchar/telco-customer-churn" target="_blank" rel="noopener noreferrer" data-copy="sourceDataset"></a>
            <a href="https://github.com/AlexMadu56/customer-churn-prediction" target="_blank" rel="noopener noreferrer" data-copy="originalRepository"></a>
            <a href="https://github.com/AlexMadu56/portfolio-dashboards" target="_blank" rel="noopener noreferrer" data-copy="dashboardRepository"></a>
          </div>
        </section>
      </main>
    </div>
  </div>
`

function t(key) {
  return copy[language][key] ?? key
}

function formatNumber(value, decimals = 0) {
  if (!Number.isFinite(value)) return '—'
  return new Intl.NumberFormat(language === 'es' ? 'es-ES' : 'en-GB', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
    useGrouping: 'always',
  }).format(value)
}

function formatMoney(value) {
  if (!Number.isFinite(value)) return '—'
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value)
}

function formatPercent(value, decimals = 2) {
  return `${formatNumber(value * 100, decimals)} %`
}

function categoryLabel(value) {
  const key = categoryKeys[value]
  return key ? t(key) : value.replaceAll('-', '–')
}

function setText(id, value) {
  const element = document.getElementById(id)
  if (element) element.textContent = value
}

function renderDictionary() {
  const body = document.getElementById('data-dictionary')
  body.replaceChildren()
  variableDescriptions.forEach(([name, descriptionKey]) => {
    const row = document.createElement('tr')
    const field = document.createElement('th')
    const meaning = document.createElement('td')
    field.scope = 'row'
    field.textContent = name
    meaning.textContent = t(descriptionKey)
    row.append(field, meaning)
    body.append(row)
  })
}

function populateFilterValues(preferred = 'all') {
  const dimension = document.getElementById('filter-dimension').value
  const select = document.getElementById('filter-value')
  select.replaceChildren()
  const all = document.createElement('option')
  all.value = 'all'
  all.textContent = t('allCustomers')
  select.append(all)
  if (dimension !== 'all') {
    Object.keys(dashboardData.byDimension[dimension]).forEach((value) => {
      const option = document.createElement('option')
      option.value = value
      option.textContent = categoryLabel(value)
      select.append(option)
    })
  }
  select.value = [...select.options].some((option) => option.value === preferred) ? preferred : 'all'
}

function renderFilterControls() {
  const dimension = document.getElementById('filter-dimension')
  const value = document.getElementById('filter-value')
  const breakdown = document.getElementById('breakdown-dimension')
  const previousDimension = dimension.value
  const previousValue = value.value
  const previousBreakdown = breakdown.value

  dimension.replaceChildren()
  const all = document.createElement('option')
  all.value = 'all'
  all.textContent = t('allCustomers')
  dimension.append(all)
  filterDimensions.forEach((key) => {
    const option = document.createElement('option')
    option.value = key
    option.textContent = t(dimensionKeys[key])
    dimension.append(option)
  })
  dimension.value = filterDimensions.includes(previousDimension) ? previousDimension : 'all'

  breakdown.replaceChildren()
  filterDimensions.forEach((key) => {
    const option = document.createElement('option')
    option.value = key
    option.textContent = t(dimensionKeys[key])
    breakdown.append(option)
  })
  breakdown.value = filterDimensions.includes(previousBreakdown) ? previousBreakdown : 'contract'
  populateFilterValues(previousValue)
}

function applyTranslations() {
  document.documentElement.lang = language
  const projectName = t('projectName')
  document.title = `${projectName} | AMG`
  document.querySelector('meta[name="application-name"]').content = projectName
  document.querySelector('meta[name="description"]').content = t('metaDescription')
  document.querySelector('meta[property="og:title"]').content = document.title
  root.querySelectorAll('[data-copy]').forEach((element) => {
    element.textContent = t(element.dataset.copy)
  })
  root.querySelectorAll('[data-copy-aria]').forEach((element) => {
    element.setAttribute('aria-label', t(element.dataset.copyAria))
  })
  root.querySelectorAll('[data-language]').forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.language === language))
  })
  const themeToggle = document.getElementById('theme-toggle')
  themeToggle.setAttribute('aria-label', t(theme === 'light' ? 'themeToDark' : 'themeToLight'))
  themeToggle.setAttribute('aria-pressed', String(theme === 'dark'))
  document.getElementById('menu-toggle').setAttribute('aria-label', t('menu'))
  renderDictionary()
  renderFilterControls()
}

function dimensionLabel(key) {
  return t(dimensionKeys[key])
}

function getSelection() {
  const dimension = document.getElementById('filter-dimension').value
  const value = document.getElementById('filter-value').value
  if (dimension === 'all' || value === 'all') {
    return { summary: dashboardData.overview, breakdowns: dashboardData.byDimension }
  }
  return dashboardData.filterCubes[dimension][value]
}

function chartColor(variable) {
  return getComputedStyle(document.documentElement).getPropertyValue(variable).trim()
}

function getChart(id) {
  const element = document.getElementById(id)
  if (!element) return null
  let chart = charts.get(id)
  if (!chart) {
    chart = echarts.init(element)
    charts.set(id, chart)
  }
  return chart
}

function chartBase() {
  return {
    animationDuration: 400,
    textStyle: { fontFamily: 'DM Sans, Inter, sans-serif', color: chartColor('--chart-text') },
    tooltip: {
      trigger: 'axis',
      backgroundColor: chartColor('--tooltip-bg'),
      borderColor: chartColor('--border'),
      textStyle: { color: chartColor('--text') },
      axisPointer: { type: 'shadow' },
    },
  }
}

function renderRateChart(id, groups, baseline = null, axisMax = null) {
  const chart = getChart(id)
  const entries = Object.entries(groups ?? {})
  if (!chart) return
  if (!entries.length) {
    chart.clear()
    return
  }
  const highest = Math.max(0.5, ...entries.map(([, row]) => row.churnRate))
  const data = entries.map(([category, row]) => ({
    value: row.churnRate,
    category,
    customers: row.customers,
    churners: row.churners,
  }))
  const isPaymentMethod = id === 'payment-churn'
  const narrowChart = chart.getWidth() < 480
  chart.setOption({
    ...chartBase(),
    grid: {
      left: isPaymentMethod ? (narrowChart ? 140 : 180) : (narrowChart ? 100 : 128),
      right: narrowChart ? 140 : 120,
      top: 10,
      bottom: 30,
    },
    xAxis: {
      type: 'value', min: 0, max: axisMax ?? Math.min(1, Math.ceil(highest * 10) / 10 + 0.1),
      name: t('chartPercentAxis'), nameLocation: 'middle', nameGap: 25,
      interval: narrowChart ? (axisMax === 0.5 ? 0.25 : 0.3) : undefined,
      axisLabel: { formatter: (value) => `${Math.round(value * 100)}%`, color: chartColor('--chart-muted') },
      splitLine: { lineStyle: { color: chartColor('--chart-grid') } }, axisLine: { show: false },
    },
    yAxis: {
      type: 'category', inverse: true, data: entries.map(([key]) => categoryLabel(key)),
      axisTick: { show: false }, axisLine: { show: false },
      axisLabel: {
        color: chartColor('--chart-text'),
        width: isPaymentMethod ? (narrowChart ? 128 : 172) : 116,
        overflow: isPaymentMethod ? 'break' : 'truncate',
      },
    },
    series: [{
      type: 'bar', data, barMaxWidth: 26,
      itemStyle: { color: chartColor('--accent'), borderRadius: [0, 3, 3, 0] },
      label: {
        show: true, position: 'right', color: chartColor('--chart-text'), fontWeight: 700,
        formatter: (item) => `${formatPercent(item.data.value)} · ${formatNumber(item.data.churners)}/${formatNumber(item.data.customers)}`,
      },
      markLine: baseline === null ? undefined : {
        symbol: 'none',
        lineStyle: { color: chartColor('--chart-muted'), type: 'dashed' },
        label: { show: false },
        data: [{ xAxis: baseline }],
      },
    }],
    tooltip: {
      ...chartBase().tooltip,
      formatter: (params) => {
        const row = params[0]?.data
        if (!row) return ''
        const referenceRate = baseline === null
          ? ''
          : `<br>${t('overallRate')}: ${formatPercent(baseline)}`
        return `<strong>${categoryLabel(row.category)}</strong><br>${t('churnCount')}: ${formatNumber(row.churners)} / ${formatNumber(row.customers)}<br>${t('churnRate')}: ${formatPercent(row.value)}${referenceRate}`
      },
    },
  }, true)
}

function renderCountDistribution(id, groups) {
  const chart = getChart(id)
  const entries = Object.entries(groups ?? {})
  if (!chart) return
  if (!entries.length) {
    chart.clear()
    return
  }
  const labels = entries.map(([key]) => categoryLabel(key))
  chart.setOption({
    ...chartBase(),
    color: [chartColor('--retained'), chartColor('--churn')],
    legend: { top: 0, textStyle: { color: chartColor('--chart-text') } },
    grid: { left: 52, right: 18, top: 38, bottom: 52, containLabel: true },
    xAxis: {
      type: 'category', data: labels,
      axisLabel: { color: chartColor('--chart-text'), interval: 0, rotate: labels.length > 4 ? 18 : 0 },
      axisLine: { lineStyle: { color: chartColor('--border') } }, axisTick: { show: false },
    },
    yAxis: {
      type: 'value', name: t('chartCustomersAxis'),
      nameTextStyle: { color: chartColor('--chart-muted') },
      axisLabel: { color: chartColor('--chart-muted') },
      splitLine: { lineStyle: { color: chartColor('--chart-grid') } },
    },
    series: [
      { name: t('retained'), type: 'bar', data: entries.map(([, row]) => row.retained), barMaxWidth: 30 },
      { name: t('churners'), type: 'bar', data: entries.map(([, row]) => row.churners), barMaxWidth: 30 },
    ],
    tooltip: {
      ...chartBase().tooltip,
      formatter: (params) => {
        const row = entries[params[0]?.dataIndex]?.[1]
        if (!row) return ''
        return `<strong>${labels[params[0].dataIndex]}</strong><br>${t('customers')}: ${formatNumber(row.customers)}<br>${t('churnCount')}: ${formatNumber(row.churners)}<br>${t('churnRate')}: ${formatPercent(row.churnRate)}`
      },
    },
  }, true)
}

function renderDistributionDonut() {
  const chart = getChart('churn-distribution')
  if (!chart) return
  const { retained, churners, customers } = dashboardData.overview
  const groups = [
    { name: t('retained'), value: retained, color: chartColor('--retained') },
    { name: t('churners'), value: churners, color: chartColor('--churn') },
  ]
  const valuesByName = new Map(groups.map((group) => [group.name, group.value]))
  chart.setOption({
    ...chartBase(),
    tooltip: {
      ...chartBase().tooltip,
      trigger: 'item',
      formatter: (item) => `${item.name}<br>${t('customers')}: ${formatNumber(item.value)}<br>${formatPercent(item.value / customers)}`,
    },
    legend: {
      bottom: 0,
      left: 'center',
      textStyle: { color: chartColor('--chart-text'), fontSize: 11 },
      itemWidth: 9,
      itemHeight: 9,
      formatter: (name) => `${name} · ${formatPercent(valuesByName.get(name) / customers, 1)} (${formatNumber(valuesByName.get(name))})`,
    },
    series: [{
      type: 'pie', radius: ['52%', '76%'], center: ['50%', '42%'],
      itemStyle: { borderColor: chartColor('--surface'), borderWidth: 3 },
      label: { show: false },
      data: groups.map((group) => ({
        ...group,
        itemStyle: { color: group.color },
      })),
    }],
  }, true)
}

function renderOverviewSegments() {
  const chart = getChart('overview-segments')
  if (!chart) return
  const segments = [
    ['paymentMethod', 'Electronic check'],
    ['contract', 'Month-to-month'],
    ['internetService', 'Fiber optic'],
  ]
  const rows = segments.map(([dimension, value]) => ({
    label: categoryLabel(value),
    dimension: dimensionLabel(dimension),
    ...dashboardData.byDimension[dimension][value],
  }))
  chart.setOption({
    ...chartBase(),
    grid: { left: chart.getWidth() < 480 ? 120 : 174, right: 104, top: 10, bottom: 24 },
    xAxis: {
      type: 'value', min: 0, max: 0.6,
      axisLabel: { formatter: (value) => `${Math.round(value * 100)}%`, color: chartColor('--chart-muted') },
      splitLine: { lineStyle: { color: chartColor('--chart-grid') } }, axisLine: { show: false },
    },
    yAxis: {
      type: 'category', inverse: true, data: rows.map((row) => row.label),
      axisLabel: { color: chartColor('--chart-text'), width: 162, overflow: 'break' },
      axisLine: { show: false }, axisTick: { show: false },
    },
    series: [{
      type: 'bar',
      data: rows.map((row) => ({ value: row.churnRate, customers: row.customers, churners: row.churners })),
      barMaxWidth: 27,
      itemStyle: { color: chartColor('--accent'), borderRadius: [0, 3, 3, 0] },
      label: {
        show: true, position: 'right', color: chartColor('--chart-text'), fontWeight: 700,
        formatter: (item) => `${formatPercent(item.data.value, 1)} · ${formatNumber(item.data.churners)}/${formatNumber(item.data.customers)}`,
      },
    }],
    tooltip: {
      ...chartBase().tooltip,
      trigger: 'item',
      formatter: (item) => {
        const row = rows[item?.dataIndex]
        if (!row) return ''
        return `<strong>${row.label} · ${row.dimension}</strong><br>${t('churnCount')}: ${formatNumber(item.data.churners)} / ${formatNumber(item.data.customers)}<br>${t('churnRate')}: ${formatPercent(item.data.value)}`
      },
    },
  }, true)
}

function renderChargeMeans() {
  const chart = getChart('charge-means')
  if (!chart) return
  const values = [
    { name: t('churners'), value: dashboardData.overview.meanChurnMonthlyCharges, color: chartColor('--churn') },
    { name: t('retained'), value: dashboardData.overview.meanRetainedMonthlyCharges, color: chartColor('--retained') },
  ]
  chart.setOption({
    ...chartBase(),
    grid: { left: 48, right: 18, top: 20, bottom: 48, containLabel: true },
    xAxis: { type: 'category', data: values.map((row) => row.name), axisLabel: { color: chartColor('--chart-text'), interval: 0 }, axisLine: { lineStyle: { color: chartColor('--border') } }, axisTick: { show: false } },
    yAxis: {
      type: 'value',
      axisLabel: {
        color: chartColor('--chart-muted'),
        formatter: (value) => new Intl.NumberFormat('en-US', {
          style: 'currency',
          currency: 'USD',
          maximumFractionDigits: 0,
        }).format(value),
      },
      splitLine: { lineStyle: { color: chartColor('--chart-grid') } },
    },
    series: [{
      type: 'bar', barMaxWidth: 72,
      data: values.map((row) => ({ value: row.value, itemStyle: { color: row.color } })),
      label: { show: true, position: 'top', formatter: (item) => formatMoney(item.value), color: chartColor('--chart-text'), fontWeight: 700 },
    }],
    tooltip: { ...chartBase().tooltip, trigger: 'item', formatter: (item) => `${values[item.dataIndex].name}<br>${formatMoney(item.value)}` },
  }, true)
}

function renderShapImportance() {
  const chart = getChart('shap-importance')
  if (!chart) return
  const rows = shapGlobal.features.slice(0, 15)
  chart.setOption({
    ...chartBase(),
    grid: { left: chart.getWidth() < 520 ? 150 : 220, right: 48, top: 8, bottom: 42, containLabel: false },
    xAxis: {
      type: 'value',
      min: 0,
      name: t('shapValueAxis'),
      nameLocation: 'middle',
      nameGap: 28,
      axisLabel: { color: chartColor('--chart-muted') },
      splitLine: { lineStyle: { color: chartColor('--chart-grid') } },
      axisLine: { show: false },
    },
    yAxis: {
      type: 'category',
      inverse: true,
      data: rows.map((row) => row.label[language]),
      axisLabel: {
        color: chartColor('--chart-text'),
        width: chart.getWidth() < 520 ? 142 : 210,
        overflow: 'truncate',
      },
      axisLine: { show: false },
      axisTick: { show: false },
    },
    series: [{
      type: 'bar',
      data: rows.map((row) => row.meanAbsShap),
      barMaxWidth: 18,
      itemStyle: { color: chartColor('--accent'), borderRadius: [0, 3, 3, 0] },
      label: {
        show: true,
        position: 'right',
        color: chartColor('--chart-text'),
        formatter: (item) => formatNumber(item.value, 3),
      },
    }],
    tooltip: {
      ...chartBase().tooltip,
      trigger: 'item',
      formatter: (item) => {
        const row = rows[item?.dataIndex]
        if (!row) return ''
        return `<strong>${row.label[language]}</strong><br>${t('shapImportanceTooltip')}: ${formatNumber(row.meanAbsShap, 6)}`
      },
    },
  }, true)
}

function renderShapBeeswarm() {
  const images = {
    es: { light: shapBeeswarmEsLight, dark: shapBeeswarmEsDark },
    en: { light: shapBeeswarmEnLight, dark: shapBeeswarmEnDark },
  }
  const image = document.getElementById('shap-beeswarm')
  image.src = images[language][theme]
  image.alt = t('shapBeeswarmAlt')
}

function renderThresholdChart() {
  const chart = getChart('threshold-metrics')
  if (!chart) return
  const thresholds = dashboardData.model.thresholds
  const metrics = ['precision', 'recall', 'f1']
  chart.setOption({
    ...chartBase(),
    color: [chartColor('--accent'), chartColor('--violet')],
    legend: { top: 0, textStyle: { color: chartColor('--chart-text') } },
    grid: { left: 58, right: 18, top: 40, bottom: 42, containLabel: true },
    tooltip: {
      ...chartBase().tooltip,
      formatter: (items) => {
        const rows = Array.isArray(items) ? items : [items]
        const metric = rows[0]?.axisValue
        if (!metric) return ''
        return `<strong>${metric}</strong><br>${rows.map((item) => `${item.seriesName}: ${formatPercent(item.value)}`).join('<br>')}`
      },
    },
    xAxis: { type: 'category', data: metrics.map(t), axisLabel: { color: chartColor('--chart-text') }, axisLine: { lineStyle: { color: chartColor('--border') } }, axisTick: { show: false } },
    yAxis: { type: 'value', min: 0, max: 1, axisLabel: { formatter: (value) => `${Math.round(value * 100)}%`, color: chartColor('--chart-muted') }, splitLine: { lineStyle: { color: chartColor('--chart-grid') } } },
    series: [
      { name: language === 'es' ? 'Umbral 0,31' : 'Threshold 0.31', type: 'bar', data: metrics.map((key) => thresholds['0.31'][key]), barMaxWidth: 30, label: { show: true, position: 'top', formatter: (item) => formatPercent(item.value, 1), color: chartColor('--chart-text') } },
      { name: language === 'es' ? 'Umbral 0,50' : 'Threshold 0.50', type: 'bar', data: metrics.map((key) => thresholds['0.50'][key]), barMaxWidth: 30, label: { show: true, position: 'top', formatter: (item) => formatPercent(item.value, 1), color: chartColor('--chart-text') } },
    ],
  }, true)
}

function renderConfusionMatrix(id, threshold) {
  const chart = getChart(id)
  if (!chart) return
  const row = dashboardData.model.thresholds[threshold]
  const predicted = [t('predictedRetained'), t('predictedChurned')]
  const actual = [t('actualRetained'), t('actualChurned')]
  const matrix = [[row.tn, row.fp], [row.fn, row.tp]]
  chart.setOption({
    ...chartBase(),
    tooltip: {
      ...chartBase().tooltip,
      formatter: (item) => {
        if (!Array.isArray(item?.data) || item.data.length < 3) return ''
        return `${actual[item.data[1]]}<br>${predicted[item.data[0]]}: ${formatNumber(item.data[2])}`
      },
    },
    grid: { left: 102, right: 14, top: 12, bottom: 68 },
    xAxis: { type: 'category', data: predicted, name: t('chartPredictedAxis'), nameLocation: 'middle', nameGap: 52, axisLabel: { color: chartColor('--chart-text'), interval: 0, width: 95, overflow: 'break' }, axisLine: { show: false }, axisTick: { show: false } },
    yAxis: { type: 'category', data: actual, name: t('chartActualAxis'), nameLocation: 'middle', nameGap: 86, axisLabel: { color: chartColor('--chart-text'), width: 90, overflow: 'break' }, axisLine: { show: false }, axisTick: { show: false } },
    visualMap: { min: 0, max: Math.max(...matrix.flat()), show: false, inRange: { color: [chartColor('--matrix-low'), chartColor('--accent')] } },
    series: [{
      type: 'heatmap',
      data: matrix.flatMap((values, y) => values.map((value, x) => [x, y, value])),
      label: { show: true, formatter: (item) => formatNumber(item.data[2]), color: chartColor('--matrix-label'), fontWeight: 700, fontSize: 16 },
      itemStyle: { borderColor: chartColor('--surface'), borderWidth: 4 },
    }],
  }, true)
}

let activeView = 'overview'

function renderCurrentView() {
  const renderers = {
    overview: () => {
      renderDistributionDonut()
      renderRateChart('contract-churn', dashboardData.byDimension.contract, null, 0.5)
      renderOverviewSegments()
    },
    churn: () => {
      renderRateChart('internet-churn', dashboardData.byDimension.internetService, dashboardData.overview.churnRate)
      renderRateChart('payment-churn', dashboardData.byDimension.paymentMethod, dashboardData.overview.churnRate)
      renderCountDistribution('tenure-distribution', dashboardData.byDimension.tenureBand)
    },
    impact: () => {
      renderChargeMeans()
      renderCountDistribution('charge-distribution', dashboardData.byDimension.monthlyChargeBand)
    },
    insights: renderInsights,
    drivers: () => {
      renderShapImportance()
      renderShapBeeswarm()
    },
    predictive: () => {
      renderThresholdChart()
      renderConfusionMatrix('confusion-031', '0.31')
      renderConfusionMatrix('confusion-050', '0.50')
    },
  }
  renderers[activeView]?.()
  requestAnimationFrame(() => {
    charts.forEach((chart) => {
      if (chart.getDom().closest('[data-view-panel]')?.dataset.viewPanel === activeView) chart.resize()
    })
  })
}

function renderInsights() {
  const selection = getSelection()
  const stats = selection.summary
  setText('insight-customers', formatNumber(stats.customers))
  setText('insight-rate', formatPercent(stats.churnRate))
  setText('insight-charge', stats.meanMonthlyCharges === null ? '—' : formatMoney(stats.meanMonthlyCharges))
  setText('insight-tenure', stats.meanTenure === null ? '—' : `${formatNumber(stats.meanTenure, 1)} ${t('monthsUnit')}`)
  const breakdownDimension = document.getElementById('breakdown-dimension').value
  const breakdowns = selection.breakdowns ?? dashboardData.byDimension
  renderRateChart('insight-breakdown-chart', breakdowns[breakdownDimension], stats.churnRate)
  renderCountDistribution('insight-tenure-chart', breakdowns.tenureBand)
  renderCountDistribution('insight-charges-chart', breakdowns.monthlyChargeBand)
}

function renderKpis() {
  const stats = dashboardData.overview
  setText('overview-customers', formatNumber(stats.customers))
  setText('overview-rate', formatPercent(stats.churnRate))
  setText('overview-churners', `${formatNumber(stats.churners)} / ${formatNumber(stats.customers)} ${t('customers').toLowerCase()}`)
  setText('overview-churn-charge', formatMoney(stats.meanChurnMonthlyCharges))
  setText('overview-retained-charge', formatMoney(stats.meanRetainedMonthlyCharges))
  setText('overview-churn-tenure', `${formatNumber(stats.meanChurnTenure, 1)} ${t('monthsUnit')}`)
  setText('overview-retained-tenure', `${formatNumber(stats.meanRetainedTenure, 1)} ${t('monthsUnit')}`)
  setText('impact-total-charges', formatMoney(stats.monthlyChargesSum))
  setText('impact-churn-charges', formatMoney(stats.churnMonthlyChargesSum))
  setText('scenario-contact-count', formatNumber(stats.churners))
  setText('model-roc-auc', formatNumber(dashboardData.model.rocAuc, 6))
  setText('model-pr-auc', formatNumber(dashboardData.model.prAuc, 6))
}

function calculateScenario() {
  const fields = ['assumption-retained', 'assumption-months', 'assumption-margin', 'assumption-cost']
    .map((id) => document.getElementById(id))
  const values = fields.map((field) => field.value.trim() === '' ? NaN : Number(field.value))
  const [retainedPct, months, marginPct, costPerContact] = values
  if (values.some((value) => !Number.isFinite(value)) ||
      retainedPct < 0 || retainedPct > 100 || months < 1 ||
      marginPct < 0 || marginPct > 100 || costPerContact < 0) {
    setText('scenario-feedback', t('scenarioNeedInputs'))
    setText('scenario-gross', '—')
    setText('scenario-cost', '—')
    setText('scenario-net', '—')
    return
  }
  const gross = dashboardData.overview.churnMonthlyChargesSum *
    (retainedPct / 100) * months * (marginPct / 100)
  const cost = dashboardData.overview.churners * costPerContact
  setText('scenario-feedback', t('scenarioAssumption'))
  setText('scenario-gross', formatMoney(gross))
  setText('scenario-cost', formatMoney(cost))
  setText('scenario-net', formatMoney(gross - cost))
}

function renderAll() {
  document.documentElement.dataset.theme = theme
  applyTranslations()
  renderKpis()
  calculateScenario()
  renderCurrentView()
  updateActiveView(activeView)
}

function updateActiveView(view) {
  activeView = view
  root.querySelectorAll('[data-view-panel]').forEach((panel) => {
    panel.hidden = panel.dataset.viewPanel !== activeView
  })
  const links = [...root.querySelectorAll('.sidebar-link')]
  links.forEach((link) => {
    const active = link.dataset.view === activeView
    link.classList.toggle('active', active)
    if (active) link.setAttribute('aria-current', 'page')
    else link.removeAttribute('aria-current')
  })
  const activeLink = links.find((link) => link.dataset.view === activeView)
  setText('current-view-title', activeLink?.querySelector('[data-copy]')?.textContent ?? '')
}

function setNavigationOpen(isOpen) {
  const toggle = document.getElementById('menu-toggle')
  const sidebar = document.getElementById('sidebar')
  const backdrop = document.getElementById('sidebar-backdrop')
  toggle.setAttribute('aria-expanded', String(isOpen))
  sidebar.classList.toggle('is-open', isOpen)
  backdrop.classList.toggle('is-visible', isOpen)
}

function initNavigation() {
  const toggle = document.getElementById('menu-toggle')
  const nav = document.getElementById('primary-navigation')
  const backdrop = document.getElementById('sidebar-backdrop')
  toggle.addEventListener('click', () => {
    const expanded = toggle.getAttribute('aria-expanded') === 'true'
    setNavigationOpen(!expanded)
  })
  nav.addEventListener('click', (event) => {
    const link = event.target.closest('a[data-view]')
    if (!link) return
    if (location.hash === link.hash) activateView(link.dataset.view)
    setNavigationOpen(false)
  })
  backdrop.addEventListener('click', () => setNavigationOpen(false))
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      setNavigationOpen(false)
      toggle.focus()
    }
  })
  window.addEventListener('hashchange', () => activateView(location.hash.slice(1)))
  const requestedView = location.hash.slice(1)
  const validView = [...root.querySelectorAll('[data-view-panel]')]
    .some((panel) => panel.dataset.viewPanel === requestedView)
  activeView = validView ? requestedView : 'overview'
  updateActiveView(activeView)
}

function activateView(view) {
  const isValid = [...root.querySelectorAll('[data-view-panel]')]
    .some((panel) => panel.dataset.viewPanel === view)
  activeView = isValid ? view : 'overview'
  updateActiveView(activeView)
  setNavigationOpen(false)
  document.querySelector('.workspace-content').scrollTop = 0
  renderCurrentView()
}

function initControls() {
  root.querySelectorAll('[data-language]').forEach((button) => {
    button.addEventListener('click', () => {
      language = button.dataset.language
      localStorage.setItem('amg-churn-language', language)
      renderAll()
    })
  })
  document.getElementById('theme-toggle').addEventListener('click', () => {
    theme = theme === 'light' ? 'dark' : 'light'
    localStorage.setItem('amg-churn-theme', theme)
    renderAll()
  })
  document.getElementById('filter-dimension').addEventListener('change', () => {
    populateFilterValues('all')
    renderInsights()
  })
  document.getElementById('filter-value').addEventListener('change', renderInsights)
  document.getElementById('breakdown-dimension').addEventListener('change', renderInsights)
  document.getElementById('reset-filters').addEventListener('click', () => {
    document.getElementById('filter-dimension').value = 'all'
    populateFilterValues('all')
    document.getElementById('breakdown-dimension').value = 'contract'
    renderInsights()
  })
  document.getElementById('scenario-form').addEventListener('input', calculateScenario)
  document.getElementById('scenario-form').addEventListener('submit', (event) => event.preventDefault())
}

function init() {
  initNavigation()
  initControls()
  renderAll()
  window.addEventListener('resize', () => {
    charts.forEach((chart) => {
      if (chart.getDom().closest('[data-view-panel]')?.dataset.viewPanel === activeView) chart.resize()
    })
  })
}

init()
