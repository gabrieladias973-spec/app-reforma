# Calculadora Reforma Tatico

Consulta de produtos na reforma tributária (CBS, IBS e Imposto Seletivo) e calculadora que compara comprar em dezembro/2026 ou em janeiro/2027.

**Abrir o app:** https://app-reforma-six.vercel.app

> O endereço precisa ter o `-six`. Sem ele, abre outro app, que não é este.

## O que tem em cada arquivo

| Arquivo | Para que serve |
|---|---|
| `index.html` | Textos, campos e abas da página |
| `css/estilo.css` | Cores, tamanhos e layout |
| `js/produtos.js` | Lista de produtos, com NCM, anexo e tributação |
| `js/app.js` | Alíquotas, cálculos, busca e relatório |

## Como atualizar um produto

Abra `js/produtos.js`. Cada linha é um produto:

| Campo | Significado | Valores |
|---|---|---|
| `p` | Nome do produto | texto |
| `a` | Anexo da LC 214/2025 | `I`, `VII`, `VIII` ou `Geral` |
| `i` | Item do anexo | texto |
| `n` | NCM | texto |
| `h` | PIS/COFINS hoje | `Tributado`, `Alíquota zero`, `Monofásico` ou `Monofásico s/ crédito` |
| `c` | CBS a partir de 2027 | `zero`, `red` (redução de 60%) ou `full` (cheia) |
| `o` | Base legal ou observação | texto |
| `s` | Imposto Seletivo, como aparece na tela | opcional |
| `sv` | Imposto Seletivo em %, usado no cálculo | opcional, número com ponto (`37.5`) |

Toda linha termina com vírgula, menos a última. As alíquotas também aparecem escritas nos textos de `index.html` e `js/app.js`: se mudarem, atualize os dois.

## Como publicar

Tudo o que entra na branch `main` é publicado pelo Vercel automaticamente, em geral em menos de um minuto. Ao enviar pelo site do GitHub, mantenha as pastas `css` e `js`.

## Dados salvos

O formulário e o relatório ficam salvos só no navegador de quem usa. Nada é enviado para um servidor.
