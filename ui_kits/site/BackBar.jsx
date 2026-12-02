const { Icon: BbIcon } = window.FlorDeTangerinaDesignSystem_d2b2d4;

// volta pelo histórico do próprio site; se a pessoa chegou direto (link), vai para a tela de origem lógica
function BackBar({ go, to = 'home', arg, label = 'Voltar' }) {
  const back = () => { if (window.history.state && window.history.state.i > 0) window.history.back(); else go(to, arg, { replace: true }); };
  return (
    <button type="button" onClick={back} className="fdt-back">
      <BbIcon name="chevron-left" size={18} />{label}
    </button>
  );
}

window.BackBar = BackBar;
