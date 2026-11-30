/* DE MOVEMENT book · pulido visual
   Arreglos de espacios: nada se sale de su tarjeta ni se pisa con lo de al lado.
   - Dashboard: la etiqueta READ/AFS/CANJEO pasa a la fila de etiquetas y el nombre usa todo el ancho. */
(function () {
  "use strict";
  const st = document.createElement("style");
  st.textContent = `
  /* tarjetas de cliente del Dashboard */
  .ccard{min-width:0;overflow:hidden}
  .ccard .nm{min-width:0;align-items:flex-start}
  .ccard .nm .cn{flex:1 1 auto;min-width:0;line-height:1.25;overflow-wrap:break-word}
  .ccard .nm .dot,.ccard .nm .ccpct{flex:none;margin-top:1px}
  .ccard .nm .dot{margin-top:5px}
  .ccard .chips{min-width:0;align-items:center}
  .ccard .chips .pill{flex:none;font-size:11px;padding:2px 8px;line-height:1.3}
  .ccard .chip{max-width:100%;white-space:normal;overflow-wrap:break-word;line-height:1.3}
  .ccard .meta,.ccard .flag,.ccard .bdline{min-width:0;overflow-wrap:break-word}
  /* Ficha · «Favoritos que caducan»: fecha y botones saltan de línea en vez de salirse del recuadro */
  .favdue .favr{flex-wrap:wrap;row-gap:6px;min-width:0}
  .favdue .favact{flex-wrap:wrap;min-width:0;max-width:100%}
  .favdue .favact input[type=date]{min-width:0;max-width:100%}
  /* Diseñar (tablet y móvil): el número del ejercicio y los botones (nota, duplicar, borrar) van en su franja de arriba,
     sin taparse con «Categoría» y «Patrón» (el estilo del modo Diseñar quitaba esa franja) */
  @media (max-width:1100px){
    body.dz .items .item:not(.wline){padding-top:46px}
  }
  /* Hoy: zona y tipo de sesión saltan de línea en vez de meterse bajo la flecha */
  .hrow .hv-main{min-width:0}
  .hrow .hv-l2{flex-wrap:wrap;row-gap:4px;min-width:0}
  .hrow .hv-l2 > *{min-width:0;max-width:100%;overflow-wrap:break-word}
  /* móviles muy estrechos (320-360 px) */
  @media (max-width:360px){
    .item .stp .stpb{flex:0 0 27px}
    .regtop .rgp{flex-wrap:wrap;row-gap:6px}
    .regtop .rgp .rgbar{flex-basis:100%}
  }
  /* Registrar: el asa para arrastrar ejercicios no se corta por la derecha */
  .rblk .rbitems .rgrip{margin-right:-2px}`;
  document.head.appendChild(st);

  function tarjetas(root) {
    (root || document).querySelectorAll(".ccard").forEach(card => {
      if (card.dataset.pul) return; card.dataset.pul = "1";
      const nm = card.querySelector(":scope > .nm"); if (!nm) return;
      // el nombre (texto suelto dentro de .nm) en su propio hueco
      [...nm.childNodes].forEach(n => { if (n.nodeType === 3 && n.textContent.trim()) { const s = document.createElement("span"); s.className = "cn"; s.textContent = n.textContent.trim(); nm.replaceChild(s, n); } });
      const pill = nm.querySelector(":scope > .pill"); const sp = nm.querySelector(":scope > .spacer");
      if (sp) sp.remove();
      if (pill) {
        let ch = card.querySelector(":scope > .chips");
        if (!ch) { ch = document.createElement("div"); ch.className = "chips"; nm.after(ch); }
        ch.prepend(pill);
      }
    });
  }

  renderBoard = (function (prev) { return function (...a) { const r = prev.apply(this, a); try { tarjetas($("#board")); } catch (e) { console.error(e); } return r; }; })(renderBoard);
  render = (function (prev) { return function (...a) { const r = prev.apply(this, a); try { tarjetas($("#main")); } catch (e) { console.error(e); } return r; }; })(render);
  window.DMpulido = { tarjetas };
})();
