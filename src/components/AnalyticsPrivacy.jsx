import { useState } from 'react';
import { analyticsAvailable, analyticsDisabled, disableAnalytics, privacyOptOut } from '../utils/analytics';

const labels = {
  en: { title: 'Usage analytics & privacy', description: 'We use Cloudflare for traffic and performance and our private Umami server for broad feature usage. We do not send your reading history, passages, personal details, donation amounts or event details to Umami. Visit counts are estimates: Umami uses IP and browser information to create a daily-rotating session identifier. No account or tracking cookie is required. Browser privacy signals are respected. Your choice applies after reloading.', off: 'Disable usage analytics on this browser', on: 'Enable usage analytics on this browser', blocked: 'Analytics is disabled by your browser privacy setting.', error: 'Could not save your preference. Use your browser’s privacy settings instead.' },
  pt: { title: 'Métricas de uso e privacidade', description: 'Usamos Cloudflare para tráfego e desempenho e nosso servidor privado Umami para medir o uso geral dos recursos. Não enviamos seu histórico de leitura, passagens, dados pessoais, valores de doações ou detalhes de eventos ao Umami. As contagens de visitas são estimativas: o Umami usa informações de IP e navegador para criar um identificador de sessão que muda diariamente. Não é preciso criar conta nem usar cookies de rastreamento. Respeitamos os sinais de privacidade do navegador. Sua escolha vale após recarregar a página.', off: 'Desativar métricas neste navegador', on: 'Ativar métricas neste navegador', blocked: 'As métricas estão desativadas pela configuração de privacidade do navegador.', error: 'Não foi possível salvar a preferência. Use as configurações de privacidade do navegador.' },
  es: { title: 'Estadísticas de uso y privacidad', description: 'Usamos Cloudflare para tráfico y rendimiento y nuestro servidor privado Umami para medir el uso general de las funciones. No enviamos a Umami el historial de lectura, pasajes, datos personales, importes de donaciones ni detalles de eventos. Las visitas son estimaciones: Umami usa información de IP y navegador para crear un identificador de sesión que cambia cada día. No se requiere cuenta ni cookies de seguimiento. Respetamos las señales de privacidad del navegador. Tu elección se aplica al recargar la página.', off: 'Desactivar las estadísticas en este navegador', on: 'Activar las estadísticas en este navegador', blocked: 'Las estadísticas están desactivadas por la configuración de privacidad del navegador.', error: 'No se pudo guardar la preferencia. Usa la configuración de privacidad del navegador.' },
  ro: { title: 'Statistici de utilizare și confidențialitate', description: 'Folosim Cloudflare pentru trafic și performanță și serverul nostru privat Umami pentru utilizarea generală a funcțiilor. Nu trimitem către Umami istoricul lecturii, pasaje, date personale, sume ale donațiilor sau detalii ale evenimentelor. Numărul vizitelor este estimativ: Umami folosește informații despre IP și browser pentru a crea un identificator de sesiune care se schimbă zilnic. Nu este necesar un cont sau cookie-uri de urmărire. Respectăm semnalele de confidențialitate ale browserului. Alegerea se aplică după reîncărcarea paginii.', off: 'Dezactivează statisticile în acest browser', on: 'Activează statisticile în acest browser', blocked: 'Statisticile sunt dezactivate prin setările de confidențialitate ale browserului.', error: 'Preferința nu a putut fi salvată. Folosește setările de confidențialitate ale browserului.' },
};

export default function AnalyticsPrivacy({ language }) {
  const [error, setError] = useState(false);
  if (!analyticsAvailable()) return null;
  const s = labels[language] || labels.en;
  const disabled = analyticsDisabled();
  const browserBlocked = privacyOptOut(window.navigator);
  return <details className="mt-2 text-xs text-accent-tint max-w-2xl">
    <summary className="min-h-11 cursor-pointer flex items-center gap-2 underline underline-offset-4">{s.title}</summary>
    <p className="leading-relaxed">{s.description}</p>
    {browserBlocked ? <p className="mt-2">{s.blocked}</p> : <button type="button" className="min-h-11 font-semibold underline underline-offset-4 text-white" onClick={() => { if (!disableAnalytics(!disabled)) setError(true); }}>{disabled ? s.on : s.off}</button>}
    {error && <p role="status">{s.error}</p>}
  </details>;
}
