// Listas de notas para maior e menor
const notasMaior = [
  { text: 'C', value: 'C' },
  { text: 'C#', value: 'Csus' },
  { text: 'D', value: 'D' },
  { text: 'D#', value: 'Dsus' },
  { text: 'E', value: 'E' },
  { text: 'F', value: 'F' },
  { text: 'F#', value: 'Fsus' },
  { text: 'G', value: 'G' },
  { text: 'G#', value: 'Gsus' },
  { text: 'A', value: 'A' },
  { text: 'A#', value: 'Asus' },
  { text: 'B', value: 'B' },
];

const notasMenor = [
  { text: 'Cm', value: 'Cm' },
  { text: 'C#m', value: 'C#m' },
  { text: 'Dm', value: 'Dm' },
  { text: 'D#m', value: 'D#m' },
  { text: 'Em', value: 'Em' },
  { text: 'Fm', value: 'Fm' },
  { text: 'F#m', value: 'F#m' },
  { text: 'Gm', value: 'Gm' },
  { text: 'G#m', value: 'G#m' },
  { text: 'Am', value: 'Am' },
  { text: 'A#m', value: 'A#m' },
  { text: 'Bm', value: 'Bm' },
];

document.addEventListener("DOMContentLoaded", () => {
  const selectPad = document.getElementById("selectPad");
  const selectNote = document.getElementById("selectNote");
  const noteView = document.getElementById("noteView");

  function atualizarNotas() {
    // Limpa o select atual
    selectNote.innerHTML = '<option disabled selected>Escolha uma nota</option>';

    // Pega o valor atual do select ("maior" ou "menor")
    const tipoTom = selectPad.value;
    const listaNotas = tipoTom === 'menor' ? notasMenor : notasMaior;

    // Popula o select com as notas corretas
    listaNotas.forEach((nota) => {
      const option = document.createElement('option');
      option.value = nota.value;
      option.textContent = nota.text;
      selectNote.appendChild(option);
    });
  }

  // Evento ao mudar entre Tom Maior e Tom Menor
  selectPad.addEventListener("change", (event) => {
    // Atualiza diretamente a variável global 'padSelected' que está no main.js
    padSelected = event.target.value; 
    console.log("Variável padSelected atualizada para:", padSelected);
    
    // Atualiza as opções do select de notas
    atualizarNotas();
  });

  // Evento ao selecionar uma nota específica
  selectNote.addEventListener("change", (event) => {
    audioName = event.target.value;
    
    if (noteView) {
      noteView.innerHTML = substituirSusPorHash(audioName);
    }
    console.log("AudioName atualizado para:", audioName);
  });

  // Inicializa o estado correto ao carregar a página
  padSelected = selectPad.value;
  atualizarNotas();
});