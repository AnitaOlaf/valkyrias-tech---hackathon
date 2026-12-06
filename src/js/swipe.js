/* =========================================================
   VIVA+ · Baralho de cartões estilo Tinder
   - arrastar para a direita = gosto / quero ir
   - arrastar para a esquerda = não gosto / agora não
   - botões, teclado (← →) e desfazer
   ========================================================= */
class Baralho {
  constructor(el, opcoes) {
    this.el = el;
    this.itens = opcoes.itens;
    this.render = opcoes.render;
    this.rotulos = opcoes.rotulos || { sim: "GOSTO", nao: "NÃO GOSTO" };
    this.aoDecidir = opcoes.aoDecidir || (() => {});
    this.aoDesfazer = opcoes.aoDesfazer || (() => {});
    this.aoAcabar = opcoes.aoAcabar || (() => {});
    this.idx = opcoes.inicio || 0;
    this.historico = opcoes.historico || [];
    this.cartas = [];          // [pos0, pos1, pos2]
    this.animando = false;
    this.limite = 100;         // px para considerar o arrasto uma decisão
    this.montar();
  }

  get acabou() { return this.idx >= this.itens.length; }

  criarCarta(i) {
    const item = this.itens[i];
    const c = document.createElement("article");
    c.className = "deck__card";
    c.setAttribute("aria-label", item.nome);
    c.innerHTML = this.render(item) +
      `<span class="carimbo carimbo--sim" aria-hidden="true">${this.rotulos.sim}</span>` +
      `<span class="carimbo carimbo--nao" aria-hidden="true">${this.rotulos.nao}</span>`;
    this.ligarArrasto(c);
    return c;
  }

  posicionar() {
    this.cartas.forEach((c, pos) => {
      c.dataset.pos = pos;
      c.style.zIndex = 10 - pos;
    });
  }

  montar() {
    for (let k = 0; k < 3 && this.idx + k < this.itens.length; k++) {
      const c = this.criarCarta(this.idx + k);
      this.cartas.push(c);
      this.el.appendChild(c);
    }
    this.posicionar();
  }

  completarPilha() {
    const prox = this.idx + this.cartas.length;
    if (this.cartas.length < 3 && prox < this.itens.length) {
      const c = this.criarCarta(prox);
      c.dataset.pos = 2;
      this.el.appendChild(c);
      this.cartas.push(c);
    }
    requestAnimationFrame(() => this.posicionar());
  }

  /* ---------- arrastar ---------- */
  ligarArrasto(c) {
    let x0 = 0, y0 = 0, dx = 0, dy = 0, ativo = false;
    const sim = () => c.querySelector(".carimbo--sim");
    const nao = () => c.querySelector(".carimbo--nao");

    c.addEventListener("pointerdown", (e) => {
      if (this.animando || c.dataset.pos !== "0") return;
      ativo = true; x0 = e.clientX; y0 = e.clientY; dx = dy = 0;
      c.setPointerCapture(e.pointerId);
      c.classList.add("arrastando");
    });
    c.addEventListener("pointermove", (e) => {
      if (!ativo) return;
      dx = e.clientX - x0; dy = e.clientY - y0;
      c.style.transform = `translate(${dx}px, ${dy * 0.25}px) rotate(${dx / 16}deg)`;
      const f = Math.min(Math.abs(dx) / this.limite, 1);
      sim().style.opacity = dx > 0 ? f : 0;
      nao().style.opacity = dx < 0 ? f : 0;
      // a carta de trás cresce enquanto a da frente sai
      const tras = this.cartas[1];
      if (tras) tras.style.transform = `translateY(${10 - 10 * f}px) scale(${0.95 + 0.05 * f})`;
    });
    const soltar = () => {
      if (!ativo) return;
      ativo = false;
      c.classList.remove("arrastando");
      if (Math.abs(dx) > this.limite) {
        this.decidir(dx > 0, { dx, dy });
      } else {
        // volta com mola suave
        c.style.transform = "";
        sim().style.opacity = 0; nao().style.opacity = 0;
        if (this.cartas[1]) this.cartas[1].style.transform = "";
      }
    };
    c.addEventListener("pointerup", soltar);
    c.addEventListener("pointercancel", soltar);
  }

  /* ---------- decidir (botões, teclado ou arrasto) ---------- */
  decidir(gostou, de) {
    if (this.animando || this.acabou) return;
    const c = this.cartas[0];
    if (!c) return;
    this.animando = true;
    const lado = gostou ? 1 : -1;
    c.querySelector(gostou ? ".carimbo--sim" : ".carimbo--nao").style.opacity = 1;
    c.querySelector(gostou ? ".carimbo--nao" : ".carimbo--sim").style.opacity = 0;
    c.classList.remove("arrastando");
    c.style.transition = "transform .55s cubic-bezier(.22,1,.36,1), opacity .55s ease";
    requestAnimationFrame(() => {
      const y = de ? de.dy * 0.25 + 40 : 40;
      c.style.transform = `translate(${lado * 160}%, ${y}px) rotate(${lado * 24}deg)`;
      c.style.opacity = "0";
    });
    const item = this.itens[this.idx];
    this.historico.push({ idx: this.idx, gostou });
    this.idx++;

    // as próximas cartas sobem na pilha
    this.cartas.shift();
    this.cartas.forEach((k) => (k.style.transform = ""));
    this.completarPilha();
    setTimeout(() => {
      c.remove();
      this.animando = false;
      this.aoDecidir(item, gostou, this.idx);
      if (this.acabou) this.aoAcabar();
    }, 480);
  }

  desfazer() {
    if (this.animando || !this.historico.length) return false;
    const h = this.historico.pop();
    this.idx = h.idx;
    const lado = h.gostou ? 1 : -1;
    const c = this.criarCarta(this.idx);
    c.style.transition = "none";
    c.style.transform = `translate(${lado * 160}%, 40px) rotate(${lado * 24}deg)`;
    c.style.opacity = "0";
    c.dataset.pos = 0;
    c.style.zIndex = 11;
    this.el.appendChild(c);
    this.cartas.unshift(c);
    if (this.cartas.length > 3) this.cartas.pop().remove();
    this.posicionar();
    this.animando = true;
    requestAnimationFrame(() => requestAnimationFrame(() => {
      c.style.transition = "";
      c.style.transform = "";
      c.style.opacity = "";
      setTimeout(() => { this.animando = false; }, 500);
    }));
    this.aoDesfazer(this.itens[this.idx], h.gostou);
    return true;
  }
}
