import { describe, it, expect, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import TablaInventario from "./TablaInventario";

// Tiempo máximo por prueba: evita fallos por lentitud en la primera ejecución
vi.setConfig({ testTimeout: 20000 });

const productos = [
  { codigo: "TAL-001", nombre: "Taladro Percutor", categoria: "Herramientas", precio: 45990, stock: 20 },
  { codigo: "MAR-001", nombre: "Martillo", categoria: "Herramientas", precio: 8990, stock: 3 },
  { codigo: "CEM-001", nombre: "Cemento 25kg", categoria: "Construcción", precio: 5490, stock: 0 },
];

describe("TablaInventario - Panel de Administración", () => {
  it("muestra un mensaje cuando no hay productos", () => {
    render(<TablaInventario productos={[]} onEditar={vi.fn()} onEliminar={vi.fn()} />);

    expect(screen.getByText("Inventario Actual (0 productos)")).toBeInTheDocument();
    expect(screen.getByText("No hay productos registrados en el inventario.")).toBeInTheDocument();
  });

  it("muestra una fila por producto con su código, nombre y categoría (READ)", () => {
    render(<TablaInventario productos={productos} onEditar={vi.fn()} onEliminar={vi.fn()} />);

    expect(screen.getByText("Inventario Actual (3 productos)")).toBeInTheDocument();
    // 1 fila de encabezado + 3 filas de productos
    expect(screen.getAllByRole("row")).toHaveLength(4);
    expect(screen.getByText("TAL-001")).toBeInTheDocument();
    expect(screen.getByText("Cemento 25kg")).toBeInTheDocument();
  });

  it("formatea el precio en pesos chilenos", () => {
    render(<TablaInventario productos={productos} onEditar={vi.fn()} onEliminar={vi.fn()} />);

    expect(screen.getByText("$45.990")).toBeInTheDocument();
    expect(screen.getByText("$8.990")).toBeInTheDocument();
  });

  it("muestra el estado del stock según la cantidad disponible", () => {
    render(<TablaInventario productos={productos} onEditar={vi.fn()} onEliminar={vi.fn()} />);

    expect(screen.getByText("20 unid.")).toBeInTheDocument();
    expect(screen.getByText("Bajo (3)")).toBeInTheDocument();
    expect(screen.getByText("Agotado (0)")).toBeInTheDocument();
  });

  it("el botón Editar entrega el producto completo de esa fila (UPDATE)", async () => {
    const onEditar = vi.fn();
    render(<TablaInventario productos={productos} onEditar={onEditar} onEliminar={vi.fn()} />);

    const fila = screen.getByText("MAR-001").closest("tr");
    await userEvent.click(within(fila).getByRole("button", { name: "Editar" }));

    expect(onEditar).toHaveBeenCalledWith(productos[1]);
  });

  it("el botón Eliminar entrega el código del producto de esa fila (DELETE)", async () => {
    const onEliminar = vi.fn();
    render(<TablaInventario productos={productos} onEditar={vi.fn()} onEliminar={onEliminar} />);

    const fila = screen.getByText("CEM-001").closest("tr");
    await userEvent.click(within(fila).getByRole("button", { name: "Eliminar" }));

    expect(onEliminar).toHaveBeenCalledWith("CEM-001");
  });
});
