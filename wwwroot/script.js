/**
 * Calculadora Web Moderna - Back-end C# Minimal API + Vanilla JS
 */

document.addEventListener('DOMContentLoaded', () => {
  // Elementos do DOM - Visor
  const displayExpression = document.getElementById('displayExpression');
  const displayCurrent = document.getElementById('displayCurrent');
  const displayStatus = document.getElementById('displayStatus');

  // Elementos do DOM - Histórico
  const historyList = document.getElementById('historyList');
  const historyEmpty = document.getElementById('historyEmpty');
  const btnClearHistory = document.getElementById('btnClearHistory');

  // Todos os botões
  const buttons = document.querySelectorAll('.keypad-grid .btn');

  // Constante de armazenamento local
  const STORAGE_KEY = 'aprendendo_calculadora_historico';

  // Estado da Calculadora
  let currentInput = '0';
  let previousInput = null;
  let activeOperator = null;
  let shouldResetDisplay = false;
  let isProcessing = false;

  // Carrega histórico do localStorage
  let historyData = loadHistory();
  renderHistory();

  /* ==========================================================================
     LÓGICA PRINCIPAL DA CALCULADORA
     ========================================================================== */

  function updateDisplay() {
    displayCurrent.textContent = currentInput;
    
    // Ajusta o tamanho da fonte se o número for muito longo
    if (currentInput.length > 12) {
      displayCurrent.style.fontSize = '1.5rem';
    } else if (currentInput.length > 8) {
      displayCurrent.style.fontSize = '1.85rem';
    } else {
      displayCurrent.style.fontSize = '2.3rem';
    }

    if (activeOperator && previousInput !== null) {
      displayExpression.textContent = `${previousInput} ${getSymbol(activeOperator)}`;
    } else if (previousInput === null) {
      // Se não houver operador ativo e não acabamos de calcular, mantém o que está
    }
  }

  function getSymbol(op) {
    switch (op) {
      case '*': return '×';
      case '/': return '÷';
      case '-': return '−';
      case '+': return '+';
      case '%': return '%';
      default: return op;
    }
  }

  function showStatus(message, isError = true) {
    displayStatus.textContent = message;
    displayStatus.style.color = isError ? 'var(--error-color)' : 'var(--accent-cyan)';
    displayStatus.classList.add('show');
    setTimeout(() => {
      displayStatus.classList.remove('show');
    }, 3200);
  }

  function handleNumber(digit) {
    if (isProcessing) return;

    if (shouldResetDisplay) {
      currentInput = digit;
      shouldResetDisplay = false;
    } else {
      if (currentInput === '0') {
        currentInput = digit;
      } else {
        if (currentInput.length < 16) {
          currentInput += digit;
        }
      }
    }
    updateDisplay();
  }

  function handleDecimal() {
    if (isProcessing) return;

    if (shouldResetDisplay) {
      currentInput = '0.';
      shouldResetDisplay = false;
    } else if (!currentInput.includes('.')) {
      currentInput += '.';
    }
    updateDisplay();
  }

  function handleToggleSign() {
    if (isProcessing || currentInput === '0') return;

    if (currentInput.startsWith('-')) {
      currentInput = currentInput.substring(1);
    } else {
      currentInput = '-' + currentInput;
    }
    updateDisplay();
  }

  function handleBackspace() {
    if (isProcessing) return;

    if (shouldResetDisplay) {
      currentInput = '0';
      shouldResetDisplay = false;
    } else if (currentInput.length > 1) {
      currentInput = currentInput.slice(0, -1);
      if (currentInput === '-' || currentInput === '-0') {
        currentInput = '0';
      }
    } else {
      currentInput = '0';
    }
    updateDisplay();
  }

  function handleClear() {
    if (isProcessing) return;

    currentInput = '0';
    previousInput = null;
    activeOperator = null;
    shouldResetDisplay = false;
    displayExpression.innerHTML = '&nbsp;';
    displayStatus.classList.remove('show');
    updateDisplay();
  }

  async function handleOperator(nextOperator) {
    if (isProcessing) return;

    // Se já havia uma operação pendente e o usuário digitou outro número, realiza o cálculo intermediário primeiro
    if (previousInput !== null && activeOperator !== null && !shouldResetDisplay) {
      await performCalculation(false);
    }

    previousInput = currentInput;
    activeOperator = nextOperator;
    shouldResetDisplay = true;
    updateDisplay();
  }

  async function handleEquals() {
    if (isProcessing) return;

    if (previousInput === null || activeOperator === null) {
      return;
    }

    await performCalculation(true);
  }

  async function performCalculation(isFinal = true) {
    const num1 = parseFloat(previousInput);
    const num2 = parseFloat(currentInput);
    const operator = activeOperator;

    if (isNaN(num1) || isNaN(num2)) {
      showStatus('Valores numéricos inválidos.');
      return;
    }

    // Tratamento preventivo no front-end para divisão por zero com mensagem amigável
    if ((operator === '/' || operator === '%') && num2 === 0) {
      showStatus('Não é possível dividir por zero!');
      displayCurrent.classList.add('error-shake');
      setTimeout(() => displayCurrent.classList.remove('error-shake'), 400);
      return;
    }

    isProcessing = true;
    displayStatus.textContent = 'Calculando...';
    displayStatus.style.color = 'var(--text-muted)';
    displayStatus.classList.add('show');

    try {
      const response = await fetch('/api/calcular', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          numero1: num1,
          numero2: num2,
          operador: operator
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.erro || 'Falha ao realizar cálculo.');
      }

      const result = data.resultado;
      const formattedResult = String(result);

      // Atualiza visualização da expressão concluída
      displayExpression.textContent = `${num1} ${getSymbol(operator)} ${num2} =`;
      currentInput = formattedResult;

      if (isFinal) {
        // Registra no histórico
        const historyEntry = {
          id: Date.now().toString(),
          expression: `${num1} ${getSymbol(operator)} ${num2}`,
          result: formattedResult,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
        };
        addHistoryItem(historyEntry);

        previousInput = null;
        activeOperator = null;
        shouldResetDisplay = true;
      } else {
        previousInput = formattedResult;
        shouldResetDisplay = true;
      }

      displayStatus.classList.remove('show');
      updateDisplay();

    } catch (error) {
      showStatus(error.message || 'Erro de comunicação com o servidor.');
    } finally {
      isProcessing = false;
    }
  }

  /* ==========================================================================
     GERENCIAMENTO DE HISTÓRICO (localStorage)
     ========================================================================== */

  function loadHistory() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      console.warn('Erro ao carregar histórico do localStorage:', e);
      return [];
    }
  }

  function saveHistory(historyArray) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(historyArray));
    } catch (e) {
      console.warn('Erro ao salvar histórico no localStorage:', e);
    }
  }

  function addHistoryItem(item) {
    historyData.unshift(item); // adiciona no início
    if (historyData.length > 50) {
      historyData.pop(); // limite de 50 itens
    }
    saveHistory(historyData);
    renderHistory();
  }

  function renderHistory() {
    historyList.innerHTML = '';

    if (!historyData || historyData.length === 0) {
      historyEmpty.classList.add('show');
      return;
    }

    historyEmpty.classList.remove('show');

    historyData.forEach((item) => {
      const li = document.createElement('li');
      li.className = 'history-item';
      li.title = `Clique para usar o resultado: ${item.result}`;
      li.setAttribute('tabindex', '0');

      li.innerHTML = `
        <span class="history-item-timestamp">${item.timestamp || ''}</span>
        <span class="history-item-expression">${item.expression} =</span>
        <span class="history-item-result">${item.result}</span>
      `;

      // Ao clicar ou pressionar Enter no item do histórico, carrega o valor no visor
      const loadItem = () => {
        currentInput = item.result;
        shouldResetDisplay = true;
        displayExpression.textContent = `Retomado: ${item.expression}`;
        updateDisplay();
        
        // Efeito visual sutil de seleção
        li.style.transform = 'scale(0.98)';
        setTimeout(() => li.style.transform = '', 150);
      };

      li.addEventListener('click', loadItem);
      li.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          loadItem();
        }
      });

      historyList.appendChild(li);
    });
  }

  btnClearHistory.addEventListener('click', () => {
    if (historyData.length === 0) return;
    
    if (confirm('Deseja realmente limpar todo o histórico de cálculos?')) {
      historyData = [];
      saveHistory(historyData);
      renderHistory();
    }
  });

  /* ==========================================================================
     INTERAÇÃO POR CLIQUES NA TELA
     ========================================================================== */

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const action = btn.dataset.action;
      const value = btn.dataset.value;

      triggerButtonFeedback(btn);

      switch (action) {
        case 'number':
          handleNumber(value);
          break;
        case 'decimal':
          handleDecimal();
          break;
        case 'operator':
          handleOperator(value);
          break;
        case 'calculate':
          handleEquals();
          break;
        case 'clear':
          handleClear();
          break;
        case 'backspace':
          handleBackspace();
          break;
        case 'toggle-sign':
          handleToggleSign();
          break;
      }
    });
  });

  function triggerButtonFeedback(buttonElement) {
    if (!buttonElement) return;
    buttonElement.classList.add('is-pressed');
    setTimeout(() => {
      buttonElement.classList.remove('is-pressed');
    }, 140);
  }

  /* ==========================================================================
     SUPORTE A TECLADO FÍSICO (keydown)
     ========================================================================== */

  window.addEventListener('keydown', (e) => {
    // Evita conflitos com atalhos de navegador como Ctrl+R, F12, etc.
    if (e.ctrlKey || e.altKey || e.metaKey) return;

    const key = e.key;
    let targetButton = null;

    // Números 0 a 9
    if (/^[0-9]$/.test(key)) {
      e.preventDefault();
      targetButton = document.querySelector(`.btn[data-action="number"][data-value="${key}"]`);
      triggerButtonFeedback(targetButton);
      handleNumber(key);
      return;
    }

    // Ponto ou Vírgula decimal
    if (key === '.' || key === ',') {
      e.preventDefault();
      targetButton = document.querySelector(`.btn[data-action="decimal"]`);
      triggerButtonFeedback(targetButton);
      handleDecimal();
      return;
    }

    // Operadores
    if (['+', '-', '*', '/', '%'].includes(key)) {
      e.preventDefault();
      targetButton = document.querySelector(`.btn[data-action="operator"][data-value="${key}"]`);
      triggerButtonFeedback(targetButton);
      handleOperator(key);
      return;
    }

    // Igual ou Enter
    if (key === 'Enter' || key === '=') {
      e.preventDefault();
      targetButton = document.querySelector(`.btn[data-action="calculate"]`);
      triggerButtonFeedback(targetButton);
      handleEquals();
      return;
    }

    // Backspace
    if (key === 'Backspace') {
      e.preventDefault();
      targetButton = document.querySelector(`.btn[data-action="backspace"]`);
      triggerButtonFeedback(targetButton);
      handleBackspace();
      return;
    }

    // Escape ou tecla 'c'/'C' para limpar
    if (key === 'Escape' || key.toLowerCase() === 'c') {
      e.preventDefault();
      targetButton = document.querySelector(`.btn[data-action="clear"]`);
      triggerButtonFeedback(targetButton);
      handleClear();
      return;
    }
  });

  // Inicializa o visor
  updateDisplay();
});
