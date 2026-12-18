const formulario = document.getElementById("formulario");
const listaAparatos = document.getElementById("lista-aparatos");
const botonAgregar = document.getElementById("boton-agregar");
const botonLimpiar = document.getElementById("boton-limpiar");
const resultado = document.getElementById("resultado");

// Aparato vacío para reutilizarlo
const aparatoInicial = listaAparatos.innerHTML;

function agregarAparato() {
  listaAparatos.insertAdjacentHTML("beforeend", aparatoInicial);
  ocultarResultado();
}

function eliminarAparato(e) {
  const botonEliminar = e.target.closest(".boton-eliminar");

  if (!botonEliminar) return;

  const aparato = botonEliminar.closest(".aparato");

  if (!aparato) return;

  aparato.remove();
  ocultarResultado();
}

function calcularConsumo(potencia, cantidad, horas, dias) {
  return (potencia * cantidad * horas * dias) / 1000;
}

function nombreInvalido(nombre) {
  const formato = /^[\p{L}\d ]{2,30}$/u;
  return !formato.test(nombre);
}

function usaNotacionInvalida(texto) {
  const numeroSimple = /^(\d+(\.\d+)?|\.\d+)$/;
  return !numeroSimple.test(texto);
}

function mostrar(contenido) {
  resultado.innerHTML = contenido;
  resultado.classList.remove("hide");
}

function ocultarResultado() {
  resultado.innerHTML = "";
  resultado.classList.add("hide");
}

function calcularTotal(e) {
  e.preventDefault();

  const camposNumericos = formulario.querySelectorAll('input[type="number"]');

  for (const campo of camposNumericos) {
    if (usaNotacionInvalida(campo.value)) {
      mostrar(
        "<p>Escribí números comunes, sin notación científica (por ejemplo, 1000 y no 1e3) ni signos.</p>",
      );
      campo.focus();
      return;
    }
  }

  const precio = Number(document.getElementById("precio").value);
  const dias = Number(document.getElementById("dias").value);

  if (precio <= 0 || dias < 1 || dias > 31) {
    mostrar(
      "<p>Revisá los datos: el precio debe ser mayor a 0 y los días, entre 1 y 31.</p>",
    );
    return;
  }

  const aparatos = listaAparatos.querySelectorAll(".aparato");
  let total = 0;
  let detalle = "";
  const consumos = [];

  if (aparatos.length === 0) {
    mostrar("<p>Agregá al menos un aparato para calcular el consumo.</p>");
    return;
  }

  for (const aparato of aparatos) {
    const nombre = aparato.querySelector(".nombre").value.trim();
    const potencia = Number(aparato.querySelector(".potencia").value);
    const cantidad = Number(aparato.querySelector(".cantidad").value);
    const horas = Number(aparato.querySelector(".horas").value);

    if (
      nombreInvalido(nombre) ||
      potencia <= 0 ||
      cantidad < 1 ||
      horas <= 0 ||
      horas > 24
    ) {
      mostrar(
        "<p>Revisá los aparatos: el nombre lleva de 2 a 30 letras o números, la potencia y la cantidad deben ser mayores a 0 y las horas no pueden pasar de 24.</p>",
      );
      return;
    }

    const consumo = calcularConsumo(potencia, cantidad, horas, dias);
    total += consumo;
    consumos.push({ nombre, consumo });
  }

  for (const item of consumos) {
    const porcentaje = (item.consumo / total) * 100;
    detalle += `
      <li>
        <span>${item.nombre}</span>
        <span>${item.consumo.toFixed(2)} kWh · $${(item.consumo * precio).toFixed(2)}</span>
        <div class="barra-consumo"><div style="width: ${porcentaje.toFixed(1)}%"></div></div>
      </li>`;
  }

  const mensaje =
    total / dias > 10
      ? "Tu consumo es alto. Mirá los consejos para ahorrar."
      : "Tu consumo es moderado.";

  mostrar(`
    <h3>Costo estimado en ${dias} días</h3>
    <p class="importe">$${(total * precio).toFixed(2)}</p>
    <p>${total.toFixed(2)} kWh en total. ${mensaje}</p>
    <ul class="detalle">${detalle}</ul>
  `);
  resultado.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function limpiarFormulario() {
  formulario.reset();
  listaAparatos.innerHTML = aparatoInicial;
  ocultarResultado();
}

formulario.addEventListener("submit", calcularTotal);
botonAgregar.addEventListener("click", agregarAparato);
listaAparatos.addEventListener("click", eliminarAparato);
botonLimpiar.addEventListener("click", limpiarFormulario);
