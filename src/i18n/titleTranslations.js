// Fixed translations of event titles and selected descriptions/locations in the sheet, so they do not depend on the
// online translation service. Keys are the titles as typed (single spaces). Each entry
// has the three languages other than the one the title is written in.
// A title that is not listed here is translated online.
const pt = (en, es, ro) => ({ en, es, ro }); // title written in Portuguese
const en = (ptText, es, ro) => ({ pt: ptText, es, ro }); // title written in English

export const titleTranslations = {
  // Portuguese titles
  '5 Edição - Açaí na Casa do Pastor': pt("5th Edition - Açaí at the Pastor's House", '5.ª Edición - Açaí en Casa del Pastor', 'Ediția a 5-a - Açaí la Casa Pastorului'),
  'Acampamento Meeks Bay - Lake Tahoe': pt('Meeks Bay Campout - Lake Tahoe', 'Campamento Meeks Bay - Lago Tahoe', 'Tabăra Meeks Bay - Lacul Tahoe'),
  'Adoração com Salmos, Música e Poesias (Dept Mulher)': pt("Worship with Psalms, Music and Poetry (Women's Ministry)", 'Adoración con Salmos, Música y Poesía (Dpto. de la Mujer)', 'Închinare cu Psalmi, Muzică și Poezie (Departamentul Femei)'),
  'Alguel Igreja Orangevale': pt('Orangevale Church Rent', 'Alquiler de la Iglesia Orangevale', 'Chiria Bisericii Orangevale'),
  'Apresentação Conjunto Reedmed (Tarde)': pt('Reedmed Ensemble Performance (Afternoon)', 'Presentación del Conjunto Reedmed (Tarde)', 'Recital al Ansamblului Reedmed (După-amiază)'),
  'Apresentação Coral (Páscoa) (Noite)': pt('Easter Choir Performance (Evening)', 'Presentación Coral de Pascua (Noche)', 'Concert Coral de Paște (Seara)'),
  'Camping Rancho Seco': pt('Rancho Seco Campout', 'Campamento en Rancho Seco', 'Tabăra Rancho Seco'),
  'Cantata Crianças - O Contador de Histórias': pt("Children's Cantata - The Storyteller", 'Cantata Infantil - El Cuentacuentos', 'Cantata Copiilor - Povestitorul'),
  'Cesta de Thanksgiving aos Homeless (Após o Culto Divino)': pt('Thanksgiving Baskets for the Homeless (After Divine Service)', 'Canastas de Acción de Gracias para Personas sin Hogar (Después del Culto Divino)', 'Coșuri de Ziua Recunoștinței pentru Oamenii Străzii (După Serviciul Divin)'),
  'Conferência Família (Depto Família)': pt('Family Conference (Family Ministries)', 'Conferencia de la Familia (Dpto. de Familia)', 'Conferința Familiei (Departamentul Familie)'),
  'Conferência Família - The Smile of Creation - Pastor Liviu Tudoroiu': pt('Family Conference - The Smile of Creation - Pastor Liviu Tudoroiu', 'Conferencia de la Familia - La Sonrisa de la Creación - Pastor Liviu Tudoroiu', 'Conferința Familiei - Zâmbetul Creației - Pastor Liviu Tudoroiu'),
  'Conferência Jovem (Depto Jovens)': pt('Youth Conference (Youth Ministries)', 'Conferencia Juvenil (Dpto. de Jóvenes)', 'Conferința de Tineret (Departamentul Tineret)'),
  'Conferência Jovem (Depto Jovens) – Dia 1 (Noite) - Por Onde Andas?': pt('Youth Conference (Youth Ministries) – Day 1 (Evening) - Where Are You Walking?', 'Conferencia Juvenil (Dpto. de Jóvenes) – Día 1 (Noche) - ¿Por Dónde Andas?', 'Conferința de Tineret (Departamentul Tineret) – Ziua 1 (Seara) - Pe Unde Umbli?'),
  'Conferência Jovem (Depto Jovens) – Dia 2 (Manhã e Tarde) - Por Onde Andas?': pt('Youth Conference (Youth Ministries) – Day 2 (Morning and Afternoon) - Where Are You Walking?', 'Conferencia Juvenil (Dpto. de Jóvenes) – Día 2 (Mañana y Tarde) - ¿Por Dónde Andas?', 'Conferința de Tineret (Departamentul Tineret) – Ziua 2 (Dimineața și După-amiază) - Pe Unde Umbli?'),
  'Conferência Jovem (Depto Jovens) – Dia 3 (Tarde) - Por Onde Andas?': pt('Youth Conference (Youth Ministries) – Day 3 (Afternoon) - Where Are You Walking?', 'Conferencia Juvenil (Dpto. de Jóvenes) – Día 3 (Tarde) - ¿Por Dónde Andas?', 'Conferința de Tineret (Departamentul Tineret) – Ziua 3 (După-amiază) - Pe Unde Umbli?'),
  'Conjunto Masculino - 5 Anos': pt("Men's Ensemble - 5 Years", 'Conjunto Masculino - 5 Años', 'Ansamblul Bărbătesc - 5 Ani'),
  'Culto Divino - Audição Entre Vozes': pt('Divine Service - Entre Vozes Audition', 'Culto Divino - Audición Entre Vozes', 'Serviciul Divin - Audiție Entre Vozes'),
  'Culto Divino - Semana de Oração': pt('Divine Service - Week of Prayer', 'Culto Divino - Semana de Oración', 'Serviciul Divin - Săptămâna de Rugăciune'),
  'Culto de Oração (Zoom) (Noite)': pt('Prayer Meeting (Zoom) (Evening)', 'Culto de Oración (Zoom) (Noche)', 'Serviciu de Rugăciune (Zoom) (Seara)'),
  'Culto de Sábado (Manhã)': pt('Sabbath Service (Morning)', 'Culto de Sábado (Mañana)', 'Serviciul de Sabat (Dimineața)'),
  'Curso de Culinária Saudável': pt('Healthy Cooking Class', 'Curso de Cocina Saludable', 'Curs de Gătit Sănătos'),
  'Dia Internacional Mulher (Culto Divino) - Milagres são reais': pt("International Women's Day (Divine Service) - Miracles Are Real", 'Día Internacional de la Mujer (Culto Divino) - Los Milagros son Reales', 'Ziua Internațională a Femeii (Serviciul Divin) - Minunile sunt Reale'),
  'ECOS 2026 (Encontro de Cordas e Sopros)': pt('ECOS 2026 (Strings and Winds Gathering)', 'ECOS 2026 (Encuentro de Cuerdas y Vientos)', 'ECOS 2026 (Întâlnirea Corzilor și Suflătorilor)'),
  'Encontro Casais (Depto Família) (Noite)': pt("Couples' Gathering (Family Ministries) (Evening)", 'Encuentro de Matrimonios (Dpto. de Familia) (Noche)', 'Întâlnirea Cuplurilor (Departamentul Familie) (Seara)'),
  'Encontro de Trios e Quartetos (Depto Música)': pt('Trios and Quartets Gathering (Music Ministry)', 'Encuentro de Tríos y Cuartetos (Dpto. de Música)', 'Întâlnirea Triourilor și Cvartetelor (Departamentul Muzică)'),
  'Ensaio Coral Orangevale (Após Culto Divino)': pt('Orangevale Choir Rehearsal (After Divine Service)', 'Ensayo del Coro Orangevale (Después del Culto Divino)', 'Repetiția Corului Orangevale (După Serviciul Divin)'),
  'Estudo Biblico (Local TBD)': pt('Bible Study (Location TBD)', 'Estudio Bíblico (Lugar por Confirmar)', 'Studiu Biblic (Locație de Stabilit)'),
  'Eu Canto um Hino de Alegria (tarde no Camping Rancho Seco)': pt('I Sing a Hymn of Joy (Afternoon at the Rancho Seco Campout)', 'Canto un Himno de Alegría (Tarde en el Campamento Rancho Seco)', 'Cânt un Imn de Bucurie (După-amiază în Tabăra Rancho Seco)'),
  'Fogueira': pt('Bonfire', 'Fogata', 'Foc de Tabără'),
  'Igreja Orangevale Fechada': pt('Orangevale Church Closed', 'Iglesia Orangevale Cerrada', 'Biserica Orangevale Închisă'),
  'Jejum - Semana de Oração (sem almoço na igreja)': pt('Fast - Week of Prayer (no lunch at church)', 'Ayuno - Semana de Oración (sin almuerzo en la iglesia)', 'Post - Săptămâna de Rugăciune (fără masă de prânz la biserică)'),
  'Liga Jovem (Depto Jovem) (Tarde)': pt('Youth Fellowship (Youth Ministries) (Afternoon)', 'Sociedad de Jóvenes (Dpto. de Jóvenes) (Tarde)', 'Întâlnirea Tinerilor (Departamentul Tineret) (După-amiază)'),
  'Mês do Santuário - Do Plano à Promessa': pt('Sanctuary Month - From Plan to Promise', 'Mes del Santuario - Del Plan a la Promesa', 'Luna Sanctuarului - De la Plan la Promisiune'),
  'Oferta de Primeiro Sábado - Sede em Siguatepeque, Honduras': pt('First Sabbath Offering - Headquarters in Siguatepeque, Honduras', 'Ofrenda del Primer Sábado - Sede en Siguatepeque, Honduras', 'Darul Primului Sabat - Sediu în Siguatepeque, Honduras'),
  'Programação de Natal': pt('Christmas Program', 'Programa de Navidad', 'Program de Crăciun'),
  'Reorganização da Igreja para 2028': pt('Church Reorganization for 2028', 'Reorganización de la Iglesia para 2028', 'Reorganizarea Bisericii pentru 2028'),
  'Reunião de Comissão': pt('Board Meeting', 'Reunión de Junta', 'Ședința Comitetului'),
  'Reunião de Membros (Após Pôr-do-Sol)': pt("Members' Meeting (After Sunset)", 'Reunión de Miembros (Después de la Puesta del Sol)', 'Adunarea Membrilor (După Apusul Soarelui)'),
  'Reunião de Membros (Após o Culto Divino)': pt("Members' Meeting (After Divine Service)", 'Reunión de Miembros (Después del Culto Divino)', 'Adunarea Membrilor (După Serviciul Divin)'),
  'Reunião de Membros - Após Pôr do Sol': pt("Members' Meeting - After Sunset", 'Reunión de Miembros - Después de la Puesta del Sol', 'Adunarea Membrilor - După Apusul Soarelui'),
  'Reunião de Membros - Votação dos Cargos (Após Pôr do Sol)': pt("Members' Meeting - Officer Elections (After Sunset)", 'Reunión de Miembros - Votación de Cargos (Después de la Puesta del Sol)', 'Adunarea Membrilor - Alegerea Slujbașilor (După Apusul Soarelui)'),
  'Santa Ceia': pt('Holy Communion', 'Santa Cena', 'Sfânta Cină'),
  'Santa Ceia (Após Pôr-do-Sol)': pt('Holy Communion (After Sunset)', 'Santa Cena (Después de la Puesta del Sol)', 'Sfânta Cină (După Apusul Soarelui)'),
  'Semana de Oração': pt('Week of Prayer', 'Semana de Oración', 'Săptămâna de Rugăciune'),
  'Semana de Oração (Leitura Domingo e Conclusão)': pt('Week of Prayer (Sunday Reading and Closing)', 'Semana de Oración (Lectura del Domingo y Clausura)', 'Săptămâna de Rugăciune (Lectura de Duminică și Încheiere)'),
  'Semana de Oração (Leitura da Quarta e Sexta)': pt('Week of Prayer (Wednesday and Friday Readings)', 'Semana de Oración (Lectura del Miércoles y Viernes)', 'Săptămâna de Rugăciune (Lectura de Miercuri și Vineri)'),
  'Semana de Oração (Leitura da Sexta e Sábado)': pt('Week of Prayer (Friday and Sabbath Readings)', 'Semana de Oración (Lectura del Viernes y Sábado)', 'Săptămâna de Rugăciune (Lectura de Vineri și Sabat)'),
  'Semana de Oração (Leitura do Domingo)': pt('Week of Prayer (Sunday Reading)', 'Semana de Oración (Lectura del Domingo)', 'Săptămâna de Rugăciune (Lectura de Duminică)'),
  'Semana de Oração (Leitura do Sábado)': pt('Week of Prayer (Sabbath Reading)', 'Semana de Oración (Lectura del Sábado)', 'Săptămâna de Rugăciune (Lectura de Sabat)'),
  'Semana de Oração - É TEMPO DE VOLTAR': pt('Week of Prayer - IT IS TIME TO RETURN', 'Semana de Oración - ES TIEMPO DE VOLVER', 'Săptămâna de Rugăciune - E TIMPUL SĂ NE ÎNTOARCEM'),
  'Semana do Adolescente - Escolhas': pt('Teen Week - Choices', 'Semana del Adolescente - Decisiones', 'Săptămâna Adolescenților - Alegeri'),
  'Sábado da Família (Tarde Livre)': pt('Family Sabbath (Free Afternoon)', 'Sábado de la Familia (Tarde Libre)', 'Sabatul Familiei (După-amiază Liberă)'),
  'Vigília da Família': pt('Family Vigil', 'Vigilia de la Familia', 'Veghe de Familie'),
  'Whispering Pines School Doação': pt('Whispering Pines School Donation', 'Donación a Whispering Pines School', 'Donație pentru Whispering Pines School'),
  'Último Dia - Recrutamento Equipe Criativa Cantata Orangevale 2027': pt('Last Day - Creative Team Sign-up for the 2027 Orangevale Cantata', 'Último Día - Reclutamiento del Equipo Creativo para la Cantata Orangevale 2027', 'Ultima Zi - Recrutarea Echipei Creative pentru Cantata Orangevale 2027'),

  // English titles
  "(CANCELADO) A Man's Role in the Church": en('(CANCELADO) O Papel do Homem na Igreja', '(CANCELADO) El Papel del Hombre en la Iglesia', '(ANULAT) Rolul Bărbatului în Biserică'),
  'Adore Him (NCC Orchestra)': en('Adore Him (Orquestra NCC)', 'Adore Him (Orquesta NCC)', 'Adore Him (Orchestra NCC)'),
  'Blessing Bags Outreach': en('Ação Sacolas de Bênção', 'Entrega de Bolsas de Bendición', 'Acțiunea Pungi cu Binecuvântări'),
  'Busy Bee - Spring Conference 2026': en('Mutirão - Conferência de Primavera 2026', 'Jornada de Trabajo - Conferencia de Primavera 2026', 'Zi de Lucru - Conferința de Primăvară 2026'),
  'Career Development Event': en('Evento de Desenvolvimento Profissional', 'Evento de Desarrollo Profesional', 'Eveniment de Dezvoltare Profesională'),
  'Career Development Sessions': en('Encontros de Desenvolvimento Profissional', 'Sesiones de Desarrollo Profesional', 'Sesiuni de Dezvoltare Profesională'),
  "Children's Department: Apple Pie Day!": en('Departamento Infantil: Dia da Torta de Maçã!', 'Departamento Infantil: ¡Día del Pastel de Manzana!', 'Departamentul Copii: Ziua Plăcintei cu Mere!'),
  'Church Officers Training Day': en('Dia de Treinamento dos Oficiais da Igreja', 'Día de Capacitación de Dirigentes de Iglesia', 'Ziua de Instruire a Slujbașilor Bisericii'),
  "Couple's Retreat - Family Department": en('Retiro de Casais - Departamento da Família', 'Retiro de Matrimonios - Departamento de Familia', 'Retragere pentru Cupluri - Departamentul Familie'),
  'Delegation Session NCC (Dia Todo)': en('Assembleia de Delegados NCC (Dia Todo)', 'Sesión de Delegados NCC (Todo el Día)', 'Sesiunea Delegaților NCC (Toată Ziua)'),
  'Fall Busy Bee': en('Mutirão de Outono', 'Jornada de Trabajo de Otoño', 'Zi de Lucru de Toamnă'),
  'Fall Conference': en('Conferência de Outono', 'Conferencia de Otoño', 'Conferința de Toamnă'),
  'Fall VegFest': en('VegFest de Outono', 'VegFest de Otoño', 'VegFest de Toamnă'),
  'Family Evangelism Seminar - Build a Light House': en('Seminário de Evangelismo da Família - Construa um Farol', 'Seminario de Evangelismo Familiar - Construye un Faro', 'Seminar de Evanghelizare în Familie - Construiește un Far'),
  "Family Olympics - Children's Department": en('Olimpíadas da Família - Departamento Infantil', 'Olimpiadas Familiares - Departamento Infantil', 'Olimpiada Familiei - Departamentul Copii'),
  'Harvest Festival - Whispering Pines Christian School': en('Festa da Colheita - Whispering Pines Christian School', 'Fiesta de la Cosecha - Whispering Pines Christian School', 'Festivalul Recoltei - Whispering Pines Christian School'),
  'Instrumental Music Gathering': en('Encontro de Música Instrumental', 'Encuentro de Música Instrumental', 'Întâlnire de Muzică Instrumentală'),
  'Kids for Kindness': en('Crianças pela Bondade', 'Niños por la Bondad', 'Copii pentru Bunătate'),
  "Living Water - Women's Bible Study (Evening)": en('Água Viva - Estudo Bíblico das Mulheres (Noite)', 'Agua Viva - Estudio Bíblico de Mujeres (Noche)', 'Apa Vie - Studiu Biblic pentru Femei (Seara)'),
  "Men's Retreat": en('Retiro dos Homens', 'Retiro de Hombres', 'Retragere pentru Bărbați'),
  'Music Camp - Arise': en('Acampamento Musical - Arise', 'Campamento Musical - Arise', 'Tabără Muzicală - Arise'),
  'Music Camp Fundraiser - Brunch (Manhã)': en('Brunch Beneficente do Acampamento Musical (Manhã)', 'Brunch Pro Fondos del Campamento Musical (Mañana)', 'Brunch de Strângere de Fonduri pentru Tabăra Muzicală (Dimineața)'),
  'NCC Choir Easter Outreach Cantata': en('Cantata Evangelística de Páscoa do Coral NCC', 'Cantata Evangelística de Pascua del Coro NCC', 'Cantata de Paște a Corului NCC'),
  'NCC Choir Practice': en('Ensaio do Coral NCC', 'Ensayo del Coro NCC', 'Repetiția Corului NCC'),
  'NCC Fall Conference 2026 - Homesick': en('Conferência de Outono NCC 2026 - Saudade de Casa', 'Conferencia de Otoño NCC 2026 - Añorando el Hogar', 'Conferința de Toamnă NCC 2026 - Dor de Casă'),
  "NCC Guy's Night": en('Noite dos Homens NCC', 'Noche de Hombres NCC', 'Seara Bărbaților NCC'),
  'NCC Orchestra Concert': en('Concerto da Orquestra NCC', 'Concierto de la Orquesta NCC', 'Concertul Orchestrei NCC'),
  'NCC Training Day (Dia Todo)': en('Dia de Treinamento NCC (Dia Todo)', 'Día de Capacitación NCC (Todo el Día)', 'Ziua de Instruire NCC (Toată Ziua)'),
  "NCC Women's Retreat - Just As I Am": en('Retiro das Mulheres NCC - Tal Como Sou', 'Retiro de Mujeres NCC - Tal Como Soy', 'Retragere pentru Femei NCC - Așa Cum Sunt'),
  'Orangevale Thanksgiving': en('Ação de Graças Orangevale', 'Acción de Gracias Orangevale', 'Ziua Recunoștinței Orangevale'),
  'Orchestra Practice': en('Ensaio da Orquestra', 'Ensayo de Orquesta', 'Repetiția Orchestrei'),
  'Ordination Service - Andrew Balbach': en('Culto de Ordenação - Andrew Balbach', 'Culto de Ordenación - Andrew Balbach', 'Serviciu de Ordinare - Andrew Balbach'),
  'Road Trip to 2027 International Youth Conference in Atlanta Georgia': en('Viagem de Carro para a Conferência Internacional de Jovens 2027 em Atlanta, Geórgia', 'Viaje por Carretera a la Conferencia Internacional de Jóvenes 2027 en Atlanta, Georgia', 'Călătorie cu Mașina la Conferința Internațională de Tineret 2027 din Atlanta, Georgia'),
  'Sabbath School Evangelism Seminar': en('Seminário de Evangelismo da Escola Sabatina', 'Seminario de Evangelismo de la Escuela Sabática', 'Seminar de Evanghelizare al Școlii de Sabat'),
  'Spanish Conference': en('Conferência em Espanhol', 'Conferencia en Español', 'Conferința în Limba Spaniolă'),
  'Spring Busy Bee': en('Mutirão de Primavera', 'Jornada de Trabajo de Primavera', 'Zi de Lucru de Primăvară'),
  'Spring VegFest': en('VegFest de Primavera', 'VegFest de Primavera', 'VegFest de Primăvară'),
  'The NCC Orchestra Presents - Adore Him (free admission)': en('A Orquestra NCC Apresenta - Adore Him (entrada franca)', 'La Orquesta NCC Presenta - Adore Him (entrada libre)', 'Orchestra NCC Prezintă - Adore Him (intrare liberă)'),
  'Trials to Triumph (Annual Camp Meeting)': en('Das Provações ao Triunfo (Reunião Campal Anual)', 'De las Pruebas al Triunfo (Campestre Anual)', 'De la Încercări la Biruință (Tabăra Anuală)'),
  'Trio Renew & Fountain of Light': en('Trio Renew e Fountain of Light', 'Trío Renew y Fountain of Light', 'Trio Renew și Fountain of Light'),
  'VBS 2027': en('Escola Cristã de Férias 2027', 'Escuela Bíblica de Vacaciones 2027', 'Școala Biblică de Vacanță 2027'),
  'VBS 2027: Case File: CREATION': en('Escola Cristã de Férias 2027: Arquivo de Investigação — CRIAÇÃO', 'Escuela Bíblica de Vacaciones 2027: Expediente — CREACIÓN', 'Școala Biblică de Vacanță 2027: Dosarul — CREAȚIA'),
  "Young People's Meeting": en('Liga Jovem', 'Reunión de Jóvenes', 'Întâlnirea Tinerilor'),
  'Lakeside Church': en('Igreja Lakeside', 'Iglesia Lakeside', 'Biserica Lakeside'),
  'Plymouth Spanish Church': en('Igreja Hispânica de Plymouth', 'Iglesia Hispana de Plymouth', 'Biserica Hispană din Plymouth'),
  'Time announced in the NCC Weekly Newsletter (January 1, 2027). End time not announced.': en('Horário anunciado no boletim semanal do NCC (1º de janeiro de 2027). Horário de término não divulgado.', 'Horario anunciado en el boletín semanal del NCC (1 de enero de 2027). Hora de finalización no anunciada.', 'Ora a fost anunțată în buletinul săptămânal NCC (1 ianuarie 2027). Ora de încheiere nu a fost anunțată.'),
  '10:00 AM – Leaders, Treasurers, Secretaries 12:30 PM – Lunch (provided for all attendees) 2:00 PM – Ordained Personnel & Deaconesses, Church Department Leaders 4:00 PM – Sabbath School Workshop End time not announced.': en(
    '10h – Líderes, tesoureiros e secretários\n12h30 – Almoço (oferecido a todos os participantes)\n14h – Obreiros ordenados, diaconisas e líderes dos departamentos da igreja\n16h – Oficina da Escola Sabatina\nHorário de término não divulgado.',
    '10:00 – Dirigentes, tesoreros y secretarios\n12:30 – Almuerzo (incluido para todos los asistentes)\n14:00 – Personal ordenado, diaconisas y dirigentes de los departamentos de la iglesia\n16:00 – Taller de Escuela Sabática\nHora de finalización no anunciada.',
    '10:00 – Conducători, casieri și secretari\n12:30 – Prânz (oferit tuturor participanților)\n14:00 – Personal ordinat, diaconese și conducătorii departamentelor bisericii\n16:00 – Atelier pentru Școala de Sabat\nOra de încheiere nu a fost anunțată.'),
  'Vacation Bible School: Are We There Yet?': en('Escola Cristã de Férias: Já Chegamos?', 'Escuela Bíblica de Vacaciones: ¿Ya Llegamos?', 'Școala Biblică de Vacanță: Am Ajuns?'),
  'VegFest: Missionary Outreach': en('VegFest: Ação Missionária', 'VegFest: Alcance Misionero', 'VegFest: Acțiune Misionară'),
  'Winter Benefit Concert - Whispering Pines School': en('Concerto Beneficente de Inverno - Whispering Pines School', 'Concierto Benéfico de Invierno - Whispering Pines School', 'Concert Caritabil de Iarnă - Whispering Pines School'),
  "Women's Department Hike": en('Trilha do Departamento Feminino', 'Caminata del Departamento de la Mujer', 'Drumeția Departamentului Femei'),
  'Yellowstone Youth Trip': en('Viagem dos Jovens a Yellowstone', 'Viaje Juvenil a Yellowstone', 'Excursia Tinerilor la Yellowstone'),
  'Young Adults Communion': en('Santa Ceia dos Jovens Adultos', 'Santa Cena de Jóvenes Adultos', 'Sfânta Cină a Tinerilor Adulți'),
  'Young Adults Vespers': en('Vésperas dos Jovens Adultos', 'Vísperas de Jóvenes Adultos', 'Vecernia Tinerilor Adulți'),
  'Young Adults: Evening Bible Study/Vespers': en('Jovens Adultos: Estudo Bíblico à Noite/Vésperas', 'Jóvenes Adultos: Estudio Bíblico Nocturno/Vísperas', 'Tineri Adulți: Studiu Biblic de Seară/Vecernie'),
};

const NCC_LABEL = / \(NCC\)$/;
const find = (title) => (Object.hasOwn(titleTranslations, title) ? titleTranslations[title] : null);

// The title in `language`, or null when it is not in the list
export const translateTitle = (title, language) => {
  const clean = title.replace(/\s+/g, ' ').trim();
  let entry = find(clean);
  let label = '';
  if (!entry && NCC_LABEL.test(clean)) {
    entry = find(clean.replace(NCC_LABEL, ''));
    label = ' (NCC)';
  }
  if (!entry) return null;
  return entry[language] ? `${entry[language]}${label}` : title;
};
