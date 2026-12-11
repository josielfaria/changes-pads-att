// CONEXÃO MIDI VIA BLUETOOTH (BLE MIDI)
//
// Implementa o protocolo padrão "MIDI over Bluetooth Low Energy", usado
// pelo M-Vave SMK-25 e pela maioria dos controladores MIDI sem fio.
//
// Funciona em dois ambientes, com o MESMO código:
//   - Web (navegador com suporte a Web Bluetooth: Chrome/Edge desktop e Android)
//   - Apk (Capacitor), via plugin @capgo/capacitor-bluetooth-low-energy, que
//     "injeta" o navigator.bluetooth dentro da WebView do app
//       npm i @capgo/capacitor-bluetooth-low-energy
//       npx cap sync
//
// A conexão via cabo (scripts/midi-connection.js, Web MIDI API) continua
// funcionando normalmente e sem nenhuma mudança. As duas formas de conexão
// dividem o mesmo pipeline de leitura das notas (handleMIDIMessage), então
// o resto do app (toms, pads, volume, log) funciona igual pra qualquer uma.

const BLE_MIDI_SERVICE_UUID = "03b80e5a-ede8-4b33-a751-6ce34ec4c700";
const BLE_MIDI_CHARACTERISTIC_UUID = "7772e5db-3868-4112-a1a9-f2669d106bf3";

let bleMidiDevice = null;
let bleMidiCharacteristic = null;

function isNativeApp() {
  return (
    typeof window.Capacitor !== "undefined" &&
    typeof window.Capacitor.isNativePlatform === "function" &&
    window.Capacitor.isNativePlatform()
  );
}

// Garante que navigator.bluetooth exista, tanto na web (nativo do navegador)
// quanto no apk (via shim do plugin Capacitor de Bluetooth).
async function ensureWebBluetoothReady() {
  if (!isNativeApp()) {
    return "bluetooth" in navigator;
  }

  const BluetoothLE = window.Capacitor.Plugins && window.Capacitor.Plugins.BluetoothLe;
  if (!BluetoothLE || !BluetoothLE.shimWebBluetooth) {
    console.warn(
      "[midi-ble] Plugin @capgo/capacitor-bluetooth-low-energy não encontrado. " +
        "Rode: npm i @capgo/capacitor-bluetooth-low-energy && npx cap sync"
    );
    return false;
  }

  await BluetoothLE.shimWebBluetooth();
  return "bluetooth" in navigator;
}

async function conectarBluetoothMidi() {
  const ready = await ensureWebBluetoothReady();
  if (!ready) {
    alert(
      "Bluetooth MIDI não disponível aqui. Na web, use Chrome/Edge (Android ou desktop). " +
        "No apk, confira se o plugin de Bluetooth foi instalado e sincronizado."
    );
    return;
  }

  try {
    bleMidiDevice = await navigator.bluetooth.requestDevice({
      filters: [{ services: [BLE_MIDI_SERVICE_UUID] }],
      optionalServices: [BLE_MIDI_SERVICE_UUID],
    });

    bleMidiDevice.addEventListener("gattserverdisconnected", onBleMidiDisconnected);

    const server = await bleMidiDevice.gatt.connect();
    const service = await server.getPrimaryService(BLE_MIDI_SERVICE_UUID);
    bleMidiCharacteristic = await service.getCharacteristic(BLE_MIDI_CHARACTERISTIC_UUID);

    await bleMidiCharacteristic.startNotifications();
    bleMidiCharacteristic.addEventListener("characteristicvaluechanged", onBleMidiData);

    deviceMidiConnected = true;
    setStyleLedConnection(true, "bluetooth");
    document.getElementById("output-info").textContent = `Bluetooth conectado: ${bleMidiDevice.name || "controlador MIDI"}.`;

    // garante que a conexão/áudio continuem ativos com o app em segundo plano
    if (typeof window.enableBackgroundMode === "function") {
      window.enableBackgroundMode();
    }
  } catch (error) {
    console.error("[midi-ble] erro ao conectar:", error);
    alert("Não foi possível conectar ao MIDI Bluetooth. Verifique se o M-Vave SMK-25 está ligado e visível pra pareamento.");
  }
}

function desconectarBluetoothMidi() {
  if (bleMidiDevice && bleMidiDevice.gatt && bleMidiDevice.gatt.connected) {
    bleMidiDevice.gatt.disconnect();
  }
}

function onBleMidiDisconnected() {
  deviceMidiConnected = false;
  setStyleLedConnection(false);
  bleMidiCharacteristic = null;
}

function onBleMidiData(event) {
  const messages = parseBleMidiPacket(event.target.value);
  messages.forEach(([status, data1, data2]) => {
    handleMIDIMessage({ data: [status, data1, data2] });
  });
}

// Quebra um pacote BLE-MIDI em uma ou mais mensagens MIDI padrão
// (status, data1, data2), do jeitinho que o resto do app já espera.
function parseBleMidiPacket(dataView) {
  const bytes = new Uint8Array(dataView.buffer, dataView.byteOffset, dataView.byteLength);
  const messages = [];
  if (bytes.length < 2) return messages;

  let i = 1; // pula o byte de header

  while (i < bytes.length) {
    // se o próximo byte também tem o bit 7 ligado, o atual é um byte de
    // timestamp (não uma mensagem MIDI) — pula pra chegar no status real
    if ((bytes[i] & 0x80) !== 0 && i + 1 < bytes.length && (bytes[i + 1] & 0x80) !== 0) {
      i++;
    }

    const status = bytes[i];
    if ((status & 0x80) === 0) break; // pacote fora do esperado, aborta
    i++;

    const messageType = status & 0xf0;
    let dataLength = 2; // note on/off, CC, pitch bend, aftertouch polifônico
    if (messageType === 0xc0 || messageType === 0xd0) {
      dataLength = 1; // program change / channel aftertouch
    } else if (status >= 0xf0) {
      dataLength = 0; // mensagens de sistema (simplificado)
    }

    const data1 = dataLength >= 1 ? bytes[i++] : 0;
    const data2 = dataLength >= 2 ? bytes[i++] : 0;

    messages.push([status, data1, data2]);
  }

  return messages;
}

document.addEventListener("DOMContentLoaded", () => {
  const connectButton = document.getElementById("btnConnectBleMidi");
  const disconnectButton = document.getElementById("btnDisconnectBleMidi");

  if (connectButton) {
    connectButton.addEventListener("click", conectarBluetoothMidi);
  }
  if (disconnectButton) {
    disconnectButton.addEventListener("click", desconectarBluetoothMidi);
  }
});
