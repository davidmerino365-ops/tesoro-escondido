/* Tesoro Escondido · En vivo — partes compartidas entre el proyector (vivo.html) y los teléfonos (unirse.html).
   La computadora y los teléfonos se conectan por internet a un servidor público de mensajes (MQTT).
   No hace falta cuenta. El primer dígito del código de sala dice qué servidor se usa. */
const BROKERS = ["wss://broker.hivemq.com:8884/mqtt", "wss://broker.emqx.io:8084/mqtt"];
const QS_ = new URLSearchParams(location.search);
const BROKER_OVERRIDE = QS_.get("broker"); /* solo para pruebas */
function brokerFor(code) { return BROKER_OVERRIDE || BROKERS[(+String(code)[0] || 1) - 1] || BROKERS[0]; }
const TOPIC = code => "tesoro-eco/v1/" + code;
function rid(n) { const a = "abcdefghijkmnpqrstuvwxyz23456789"; let s = ""; for (let i = 0; i < n; i++) s += a[Math.floor(Math.random() * a.length)]; return s; }
function connectMQ(code, onMsg, onState) {
  const c = mqtt.connect(brokerFor(code), { clientId: "te_" + rid(10), clean: true, keepalive: 30, reconnectPeriod: 2000, connectTimeout: 8000, protocolVersion: 4 });
  c.on("connect", () => onState && onState("on"));
  c.on("reconnect", () => onState && onState("re"));
  c.on("offline", () => onState && onState("off"));
  c.on("error", () => onState && onState("err"));
  c.on("message", (t, buf) => { let m; try { m = JSON.parse(buf.toString()); } catch (e) { return; } onMsg(t, m); });
  return c;
}
const COLORS = ["#e21b3c", "#1368ce", "#d89e00", "#26890c"];
const SHAPES = ["▲", "◆", "●", "■"];
const BOOK_EN = {"Génesis":"Genesis","Éxodo":"Exodus","Levítico":"Leviticus","Números":"Numbers","Deuteronomio":"Deuteronomy","Josué":"Joshua","Jueces":"Judges","Rut":"Ruth","1 Samuel":"1 Samuel","2 Samuel":"2 Samuel","1 Reyes":"1 Kings","2 Reyes":"2 Kings","1 Crónicas":"1 Chronicles","2 Crónicas":"2 Chronicles","Esdras":"Ezra","Nehemías":"Nehemiah","Ester":"Esther","Job":"Job","Salmos":"Psalms","Proverbios":"Proverbs","Eclesiastés":"Ecclesiastes","Cantares":"Song of Solomon","Isaías":"Isaiah","Jeremías":"Jeremiah","Lamentaciones":"Lamentations","Ezequiel":"Ezekiel","Daniel":"Daniel","Oseas":"Hosea","Joel":"Joel","Amós":"Amos","Abdías":"Obadiah","Jonás":"Jonah","Miqueas":"Micah","Nahúm":"Nahum","Habacuc":"Habakkuk","Sofonías":"Zephaniah","Hageo":"Haggai","Zacarías":"Zechariah","Malaquías":"Malachi","Mateo":"Matthew","Marcos":"Mark","Lucas":"Luke","Juan":"John","Hechos":"Acts","Romanos":"Romans","1 Corintios":"1 Corinthians","2 Corintios":"2 Corinthians","Gálatas":"Galatians","Efesios":"Ephesians","Filipenses":"Philippians","Colosenses":"Colossians","1 Tesalonicenses":"1 Thessalonians","2 Tesalonicenses":"2 Thessalonians","1 Timoteo":"1 Timothy","2 Timoteo":"2 Timothy","Tito":"Titus","Filemón":"Philemon","Hebreos":"Hebrews","Santiago":"James","1 Pedro":"1 Peter","2 Pedro":"2 Peter","1 Juan":"1 John","2 Juan":"2 John","3 Juan":"3 John","Judas":"Jude","Apocalipsis":"Revelation"};
function esc(s) { return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]); }
function fmt(n) { return Math.round(n).toLocaleString("es-MX"); }
