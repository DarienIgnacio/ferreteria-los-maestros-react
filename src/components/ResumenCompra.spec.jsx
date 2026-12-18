import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ResumenCompra from "./ResumenCompra";

// Tiempo máximo por prueba: evita fallos por lentitud en la primera ejecución
vi.setConfig({ testTimeout: 20000 });

function renderResumen(props = {}) {
  const handlers = { onVaciarCarrito: vi.fn(), onFinalizarCompra: vi.fn() };
  render(<ResumenCompra totalPagar={11900} cantidadTotal={3} {...handlers} {...props} />);
  return handlers;
}

describe("ResumenCompra", () => {
  it("desglosa el total en neto e IVA (19%)", () => {
    renderResumen();

    expect(screen.getByText("Productos (3):")).toBeInTheDocument();
    expect(screen.getByText("$10.000")).toBeInTheDocument(); // neto = 11.900 / 1,19
    expect(screen.getByText("$1.900")).toBeInTheDocument(); // IVA
    expect(screen.getByText("$11.900")).toBeInTheDocument(); // total
  });

  it("neto + IVA siempre suman el total aunque haya redondeo", () => {
    renderResumen({ totalPagar: 45990 });

    // neto = round(45.990 / 1,19) = 38.647 ; IVA = 45.990 - 38.647 = 7.343
    expect(screen.getByText("$38.647")).toBeInTheDocument();
    expect(screen.getByText("$7.343")).toBeInTheDocument();
    expect(screen.getByText("$45.990")).toBeInTheDocument();
  });

  it("con total 0 muestra todos los montos en $0", () => {
    renderResumen({ totalPagar: 0, cantidadTotal: 0 });

    expect(screen.getAllByText("$0")).toHaveLength(3);
  });

  it("el botón Confirmar Compra llama a onFinalizarCompra", async () => {
    const { onFinalizarCompra, onVaciarCarrito } = renderResumen();

    await userEvent.click(screen.getByRole("button", { name: "Confirmar Compra" }));

    expect(onFinalizarCompra).toHaveBeenCalledTimes(1);
    expect(onVaciarCarrito).not.toHaveBeenCalled();
  });

  it("el botón Vaciar Carrito llama a onVaciarCarrito", async () => {
    const { onVaciarCarrito } = renderResumen();

    await userEvent.click(screen.getByRole("button", { name: "Vaciar Carrito" }));

    expect(onVaciarCarrito).toHaveBeenCalledTimes(1);
  });
});
