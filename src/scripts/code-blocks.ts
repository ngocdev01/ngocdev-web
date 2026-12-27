export function enhanceCodeBlocks(prose: Element) {
  const labels: Record<string, string> = {
    csharp: 'C#', javascript: 'JavaScript', typescript: 'TypeScript',
    python: 'Python', hlsl: 'HLSL', css: 'CSS', json: 'JSON'
  };
  for (const block of prose.querySelectorAll<HTMLElement>('pre')) {
    const code = block.querySelector('code');
    if (!code || block.previousElementSibling?.classList.contains('code-bar')) continue;
    const language = block.dataset.language;
    if (!language && !navigator.clipboard) continue;
    const bar = document.createElement('div');
    bar.className = 'code-bar';
    if (language) {
      const label = document.createElement('span');
      label.className = 'metadata';
      label.textContent = labels[language] ?? language;
      bar.append(label);
    }
    block.before(bar);
    if (!navigator.clipboard) continue;
    const button = document.createElement('button');
    button.textContent = 'Copy code';
    button.setAttribute('aria-live','polite');
    let resetTimer: number | undefined;
    button.onclick = async () => {
      window.clearTimeout(resetTimer);
      button.classList.remove('copied');
      try {
        await navigator.clipboard.writeText(code.textContent ?? '');
        button.textContent = 'Copied';
        button.classList.add('copied');
      } catch { button.textContent = 'Select and copy manually' }
      resetTimer = window.setTimeout(() => {
        button.textContent = 'Copy code';
        button.classList.remove('copied');
      }, 2000);
    };
    bar.append(button);
  }
}
