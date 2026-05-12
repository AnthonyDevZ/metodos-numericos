document.addEventListener('DOMContentLoaded', () => {
    const sizeInput = document.getElementById('matrix-size');
    const btnGenerate = document.getElementById('btn-generate');
    const btnLoadExample = document.getElementById('btn-load-example');
    const equationGrid = document.getElementById('equation-grid');
    const initialVectorGrid = document.getElementById('initial-vector-grid');
    
    const btnSolveJacobi = document.getElementById('btn-solve-jacobi');
    const btnSolveGauss = document.getElementById('btn-solve-gauss');
    const numIterationsInput = document.getElementById('num-iterations');
    
    const resultsSection = document.getElementById('results-section');
    const tabs = document.querySelectorAll('.tab');
    const tabContents = document.querySelectorAll('.tab-content');
    
    const btnEn = document.getElementById('btn-en');
    const btnEs = document.getElementById('btn-es');

    const t = {
        'en': {
            'subtitle': 'Iterative Solver for Linear Equation Systems',
            'config_title': 'Configuration',
            'config_vars': 'Variables (n):',
            'config_iters': 'Iterations:',
            'btn-generate': 'Generate Matrix',
            'btn-load-example': 'Load Example',
            'system_title': 'System of Equations',
            'initial_vector': 'Initial Vector (x₀)',
            'btn-solve-jacobi': 'Solve with Jacobi',
            'btn-solve-gauss': 'Solve with Gauss-Seidel',
            'results_title': 'Results',
            'tab_jacobi': 'Jacobi Method',
            'tab_gauss': 'Gauss-Seidel Method',
            'variable_col': 'Variable',
            'calc_col': 'Calculation',
            'val_col': 'Value',
            'err_col': 'Error |x_new - x_old|',
            'iter_title': 'Iteration {0}',
            'error_zero_diagonal': 'Diagonal element a[{0}][{0}] is zero. The method cannot proceed.'
        },
        'es': {
            'subtitle': 'Solucionador Iterativo de Sistemas de Ecuaciones Lineales',
            'config_title': 'Configuración',
            'config_vars': 'Variables (n):',
            'config_iters': 'Iteraciones:',
            'btn-generate': 'Generar Matriz',
            'btn-load-example': 'Cargar Ejemplo',
            'system_title': 'Sistema de Ecuaciones',
            'initial_vector': 'Vector Inicial (x₀)',
            'btn-solve-jacobi': 'Resolver con Jacobi',
            'btn-solve-gauss': 'Resolver con Gauss-Seidel',
            'results_title': 'Resultados',
            'tab_jacobi': 'Método de Jacobi',
            'tab_gauss': 'Método de Gauss-Seidel',
            'variable_col': 'Variable',
            'calc_col': 'Cálculo',
            'val_col': 'Valor',
            'err_col': 'Error |x_new - x_old|',
            'iter_title': 'Iteración {0}',
            'error_zero_diagonal': 'El elemento diagonal a[{0}][{0}] es cero. El método no puede continuar.'
        }
    };
    
    let currentLang = 'en';

    function updateLanguage() {
        const d = t[currentLang];
        Object.keys(d).forEach(id => {
            const el = document.getElementById(id);
            if (el) el.innerText = d[id];
        });
        // We also need to re-render results if they exist, but for now we just change static strings
        // Re-calculate to translate table headers if results are visible
        if (!resultsSection.classList.contains('hidden')) {
            const activeTab = document.querySelector('.tab.active').dataset.tab;
            solve(activeTab === 'tab-jacobi' ? 'jacobi' : 'gauss');
        }
    }

    btnEn.addEventListener('click', () => {
        currentLang = 'en';
        btnEn.classList.add('active');
        btnEs.classList.remove('active');
        updateLanguage();
    });

    btnEs.addEventListener('click', () => {
        currentLang = 'es';
        btnEs.classList.add('active');
        btnEn.classList.remove('active');
        updateLanguage();
    });

    // Generate initial grid
    generateGrid(parseInt(sizeInput.value));

    // Event Listeners
    btnGenerate.addEventListener('click', () => {
        let n = parseInt(sizeInput.value);
        if (n < 2) n = 2;
        if (n > 10) n = 10;
        sizeInput.value = n;
        generateGrid(n);
    });

    btnLoadExample.addEventListener('click', () => {
        sizeInput.value = 4;
        generateGrid(4);
        loadExampleData();
    });

    btnSolveJacobi.addEventListener('click', () => {
        solve('jacobi');
    });

    btnSolveGauss.addEventListener('click', () => {
        solve('gauss');
    });

    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => t.classList.remove('active'));
            tabContents.forEach(c => c.classList.remove('active'));
            
            tab.classList.add('active');
            document.getElementById(tab.dataset.tab).classList.add('active');
        });
    });

    function generateGrid(n) {
        equationGrid.innerHTML = '';
        equationGrid.style.gridTemplateColumns = `repeat(${n}, auto) auto auto`;

        for (let i = 0; i < n; i++) {
            const rowDiv = document.createElement('div');
            rowDiv.className = 'equation-row';
            
            for (let j = 0; j < n; j++) {
                const termDiv = document.createElement('div');
                termDiv.className = 'term';
                
                const input = document.createElement('input');
                input.type = 'number';
                input.id = `a_${i}_${j}`;
                input.step = 'any';
                input.value = (i === j) ? '1' : '0'; // default diagonal dominance
                
                const span = document.createElement('span');
                span.innerHTML = `x<sub>${j+1}</sub> ${j < n - 1 ? '+' : ''}`;
                
                termDiv.appendChild(input);
                termDiv.appendChild(span);
                rowDiv.appendChild(termDiv);
            }
            
            const eqSign = document.createElement('div');
            eqSign.className = 'equals-sign';
            eqSign.textContent = '=';
            rowDiv.appendChild(eqSign);
            
            const constDiv = document.createElement('div');
            constDiv.className = 'term';
            const constInput = document.createElement('input');
            constInput.type = 'number';
            constInput.id = `b_${i}`;
            constInput.step = 'any';
            constInput.value = '0';
            constDiv.appendChild(constInput);
            rowDiv.appendChild(constDiv);
            
            equationGrid.appendChild(rowDiv);
        }

        // Initial vector
        initialVectorGrid.innerHTML = '';
        for (let i = 0; i < n; i++) {
            const termDiv = document.createElement('div');
            termDiv.className = 'term';
            
            const span = document.createElement('span');
            span.innerHTML = `x<sub>${i+1}</sub><sup>(0)</sup> = `;
            
            const input = document.createElement('input');
            input.type = 'number';
            input.id = `x0_${i}`;
            input.step = 'any';
            input.value = '0';
            
            termDiv.appendChild(span);
            termDiv.appendChild(input);
            initialVectorGrid.appendChild(termDiv);
        }
        
        resultsSection.classList.add('hidden');
    }

    function loadExampleData() {
        // Example from user's conversation (4x4 matrix)
        // 15x1 - 2x2 - 6x3 = 300
        // -2x1 + 12x2 - 4x3 - x4 = 0
        // -6x1 - 4x2 + 19x3 - 9x4 = 0
        // -x2 - 9x3 + 21x4 = 0
        
        const data = [
            [15, -2, -6, 0, 300],
            [-2, 12, -4, -1, 0],
            [-6, -4, 19, -9, 0],
            [0, -1, -9, 21, 0]
        ];

        for (let i = 0; i < 4; i++) {
            for (let j = 0; j < 4; j++) {
                document.getElementById(`a_${i}_${j}`).value = data[i][j];
            }
            document.getElementById(`b_${i}`).value = data[i][4];
            document.getElementById(`x0_${i}`).value = 0;
        }
    }

    function getSystemData() {
        const n = parseInt(sizeInput.value);
        const A = [];
        const b = [];
        const x0 = [];

        for (let i = 0; i < n; i++) {
            A[i] = [];
            for (let j = 0; j < n; j++) {
                A[i][j] = parseFloat(document.getElementById(`a_${i}_${j}`).value) || 0;
            }
            b[i] = parseFloat(document.getElementById(`b_${i}`).value) || 0;
            x0[i] = parseFloat(document.getElementById(`x0_${i}`).value) || 0;
        }

        const maxIter = parseInt(numIterationsInput.value) || 3;

        return { n, A, b, x0, maxIter };
    }

    function solve(method) {
        const { n, A, b, x0, maxIter } = getSystemData();
        
        // Validate diagonal dominance/zeros
        for (let i = 0; i < n; i++) {
            if (Math.abs(A[i][i]) === 0) {
                alert(t[currentLang]['error_zero_diagonal'].replace(/\{0\}/g, i+1));
                return;
            }
        }

        resultsSection.classList.remove('hidden');
        
        if (method === 'jacobi') {
            document.querySelector('[data-tab="tab-jacobi"]').click();
            runJacobi(n, A, b, x0, maxIter);
        } else {
            document.querySelector('[data-tab="tab-gauss"]').click();
            runGaussSeidel(n, A, b, x0, maxIter);
        }
    }

    function runJacobi(n, A, b, x0, maxIter) {
        const container = document.getElementById('tab-jacobi');
        container.innerHTML = '';
        
        let x_prev = [...x0];
        let x_curr = new Array(n).fill(0);

        for (let iter = 1; iter <= maxIter; iter++) {
            const card = document.createElement('div');
            card.className = `iteration-card ${iter === maxIter ? 'final-result' : ''}`;
            card.innerHTML = `<h4>${t[currentLang]['iter_title'].replace('{0}', iter)}</h4>`;
            
            const table = document.createElement('table');
            table.className = 'iteration-table';
            table.innerHTML = `<tr><th>${t[currentLang]['variable_col']}</th><th>${t[currentLang]['calc_col']}</th><th>${t[currentLang]['val_col']}</th><th>${t[currentLang]['err_col']}</th></tr>`;
            
            for (let i = 0; i < n; i++) {
                let sum = 0;
                let calcStr = `(${b[i]}`;
                for (let j = 0; j < n; j++) {
                    if (i !== j) {
                        sum += A[i][j] * x_prev[j];
                        let val = A[i][j] * x_prev[j];
                        let sign = val >= 0 ? '-' : '+';
                        calcStr += ` ${sign} ${Math.abs(A[i][j])}(${x_prev[j].toFixed(3)})`;
                    }
                }
                x_curr[i] = (b[i] - sum) / A[i][i];
                let error = Math.abs(x_curr[i] - x_prev[i]);
                calcStr += `) / ${A[i][i]}`;
                
                table.innerHTML += `
                    <tr>
                        <td>x<sub>${i+1}</sub></td>
                        <td class="equation-step">${calcStr}</td>
                        <td><strong>${x_curr[i].toFixed(5)}</strong></td>
                        <td style="color: var(--secondary); font-size: 0.9em;">${error.toFixed(5)}</td>
                    </tr>
                `;
            }
            
            card.appendChild(table);
            container.appendChild(card);
            
            x_prev = [...x_curr];
        }
    }

    function runGaussSeidel(n, A, b, x0, maxIter) {
        const container = document.getElementById('tab-gauss');
        container.innerHTML = '';
        
        let x_curr = [...x0]; // Will update in place

        for (let iter = 1; iter <= maxIter; iter++) {
            const card = document.createElement('div');
            card.className = `iteration-card ${iter === maxIter ? 'final-result' : ''}`;
            card.innerHTML = `<h4>${t[currentLang]['iter_title'].replace('{0}', iter)}</h4>`;
            
            const table = document.createElement('table');
            table.className = 'iteration-table';
            table.innerHTML = `<tr><th>${t[currentLang]['variable_col']}</th><th>${t[currentLang]['calc_col']}</th><th>${t[currentLang]['val_col']}</th><th>${t[currentLang]['err_col']}</th></tr>`;
            
            for (let i = 0; i < n; i++) {
                let sum = 0;
                let calcStr = `(${b[i]}`;
                for (let j = 0; j < n; j++) {
                    if (i !== j) {
                        sum += A[i][j] * x_curr[j]; // Uses latest available values
                        let val = A[i][j] * x_curr[j];
                        let sign = val >= 0 ? '-' : '+';
                        calcStr += ` ${sign} ${Math.abs(A[i][j])}(${x_curr[j].toFixed(3)})`;
                    }
                }
                let old_val = x_curr[i];
                x_curr[i] = (b[i] - sum) / A[i][i];
                let error = Math.abs(x_curr[i] - old_val);
                calcStr += `) / ${A[i][i]}`;
                
                table.innerHTML += `
                    <tr>
                        <td>x<sub>${i+1}</sub></td>
                        <td class="equation-step">${calcStr}</td>
                        <td><strong>${x_curr[i].toFixed(5)}</strong></td>
                        <td style="color: var(--secondary); font-size: 0.9em;">${error.toFixed(5)}</td>
                    </tr>
                `;
            }
            
            card.appendChild(table);
            container.appendChild(card);
        }
    }
});
