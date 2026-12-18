import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ItemCarrito from "./ItemCarrito";

// Tiempo máximo por prueba: evita fallos por lentitud en la primera ejecución
vi.setConfig({ testTimeout: 20000 });

const itemBase = {
  codigo: "TAL-001",
  nombre: "Taladro Percutor",
  precio: 45990,
  cantidad: 2,
  stock: 5,
  imagen: "/img/taladro.jpg",
};

function renderItem(item = itemBase) {
  const handlers = { onIncrementar: vi.fn(), onDecrementar: vi.fn(), onEliminar: vi.fn() };
  render(<ItemCarrito item={item} {...handlers} />);
  return handlers;
}

describe("ItemCarrito", () => {
  it("muestra nombre, código, precio unitario e imagen del producto", () => {
    renderItem();

    expect(screen.getByText("Taladro Percutor")).toBeInTheDocument();
    expect(screen.getByText("Código: TAL-001")).toBeInTheDocument();
    expect(screen.getByText("Unitario: $45.990")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Taladro Percutor" })).toHaveAttribute("src", "/img/taladro.jpg");
  });

  it("calcula el subtotal como precio × cantidad", () => {
    renderItem();

    expect(screen.getByText("2")).toBeInTheDocument();
    expect(screen.getByText("$91.980")).toBeInTheDocument();
  });

  it("el botón + incrementa usando el código del producto", async () => {
    const { onIncrementar } = renderItem();

    await userEvent.click(screen.getByRole("button", { name: "+" }));

    expect(onIncrementar).toHaveBeenCalledWith("TAL-001");
  });

  it("el botón - decrementa usando el código del producto", async () => {
    const { onDecrementar } = renderItem();

    await userEvent.click(screen.getByRole("button", { name: "-" }));

    expect(onDecrementar).toHaveBeenCalledWith("TAL-001");
  });

  it("deshabilita el botón - cuando la cantidad es 1", () => {
    renderItem({ ...itemBase, cantidad: 1 });

    expect(screen.getByRole("button", { name: "-" })).toBeDisabled();
  });

  it("deshabilita el botón + cuando la cantidad alcanza el stock", () => {
    renderItem({ ...itemBase, cantidad: 5, stock: 5 });

    expect(screen.getByRole("button", { name: "+" })).toBeDisabled();
  });

  it("el botón Eliminar quita el producto usando su código", async () => {
    const { onEliminar } = renderItem();

    await userEvent.click(screen.getByRole("button", { name: "Eliminar" }));

    expect(onEliminar).toHaveBeenCalledWith("TAL-001");
  });
});
