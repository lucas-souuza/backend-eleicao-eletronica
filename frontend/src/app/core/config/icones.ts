import { addIcons } from 'ionicons';
import {
  addOutline,
  alertCircleOutline,
  arrowBackOutline,
  barChartOutline,
  calendarOutline,
  checkmarkCircleOutline,
  cloudOfflineOutline,
  createOutline,
  fileTrayOutline,
  flagOutline,
  logInOutline,
  logOutOutline,
  peopleOutline,
  personCircleOutline,
  playOutline,
  refreshOutline,
  stopOutline,
  trashOutline,
} from 'ionicons/icons';

/**
 * Registra os ícones usados no app (pelo nome, ex.: <ion-icon name="add-outline">).
 * Ao usar um ícone novo, importe e adicione aqui.
 * Lista completa: https://ionic.io/ionicons
 */
export function registrarIcones(): void {
  addIcons({
    addOutline,
    alertCircleOutline,
    arrowBackOutline,
    barChartOutline,
    calendarOutline,
    checkmarkCircleOutline,
    cloudOfflineOutline,
    createOutline,
    fileTrayOutline,
    flagOutline,
    logInOutline,
    logOutOutline,
    peopleOutline,
    personCircleOutline,
    playOutline,
    refreshOutline,
    stopOutline,
    trashOutline,
  });
}
