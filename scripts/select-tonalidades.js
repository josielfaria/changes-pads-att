// Definimos as listas de notas para maior e menor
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

const selectPad = document.getElementById('selectPad');
const selectNote = document.getElementById('selectNote');

// Função para atualizar as opções do segundo select
function atualizarNotas() {
  // Limpa o select atual
  selectNote.innerHTML = '<option disabled selected>Escolha uma nota</option>';

  // Verifica qual tom está selecionado
  const tipoTom = selectPad.value;
  const listaNotas = tipoTom === 'menor' ? notasMenor : notasMaior;

  // Adiciona as novas opções
  listaNotas.forEach((nota) => {
    const option = document.createElement('option');
    option.value = nota.value;
    option.textContent = nota.text;
    selectNote.appendChild(option);
  });
}

// Executa a função ao mudar a seleção do primeiro select
selectPad.addEventListener('change', atualizarNotas);

// Executa a função no carregamento da página para inicializar com o tom "maior"
atualizarNotas();
