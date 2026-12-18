import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import FiltrosCatalogo from "./FiltrosCatalogo";

// Tiempo máximo por prueba: evita fallos por lentitud en la primera ejecución
vi.setConfig({ testTimeout: 20000 });

const categorias = ["Herramientas", "Construcción", "Pinturas"];

function renderFiltros(props = {}) {
  const setCategoria = vi.fn();
  const setFiltroStock = vi.fn();
  render(
    <FiltrosCatalogo
      categoria=""
      setCategoria={setCategoria}
      categorias={categorias}
      filtroStock="todos"
      setFiltroStock={setFiltroStock}
      {...props}
    />
  );
  return { setCategoria, setFiltroStock };
}

describe("FiltrosCatalogo", () => {
  it("asocia cada etiqueta con su selector (labels accesibles)", () => {
    renderFiltros();

    expect(screen.getByLabelText("Categoría")).toBeInTheDocument();
    expect(screen.getByLabelText("Disponibilidad")).toBeInTheDocument();
  });

  it("lista la opción 'Todas las categorías' y cada categoría recibida", () => {
    renderFiltros();

    const opciones = screen.getAllByRole("option").map((o) => o.textContent);
    expect(opciones).toEqual(expect.arrayContaining(["Todas las categorías", ...categorias]));
  });

  it("muestra las tres opciones de disponibilidad", () => {
    renderFiltros();

    expect(screen.getByRole("option", { name: "Todos los productos" })).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "Solo en Stock (Disponible)" })).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "Agotados" })).toBeInTheDocument();
  });

  it("refleja los valores seleccionados que recibe por props", () => {
    renderFiltros({ categoria: "Pinturas", filtroStock: "agotado" });

    expect(screen.getByLabelText("Categoría")).toHaveValue("Pinturas");
    expect(screen.getByLabelText("Disponibilidad")).toHaveValue("agotado");
  });

  it("al cambiar la categoría llama a setCategoria con el valor elegido", async () => {
    const { setCategoria } = renderFiltros();

    await userEvent.selectOptions(screen.getByLabelText("Categoría"), "Construcción");

    expect(setCategoria).toHaveBeenCalledWith("Construcción");
  });

  it("al cambiar la disponibilidad llama a setFiltroStock con el valor elegido", async () => {
    const { setFiltroStock } = renderFiltros();

    await userEvent.selectOptions(screen.getByLabelText("Disponibilidad"), "disponible");

    expect(setFiltroStock).toHaveBeenCalledWith("disponible");
  });
});
