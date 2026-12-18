import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import TarjetaProducto from "./TarjetaProducto";

// Tiempo máximo por prueba: evita fallos por lentitud en la primera ejecución
vi.setConfig({ testTimeout: 20000 });

const producto = {
  id: 7,
  codigo: "TAL-001",
  nombre: "Taladro Percutor",
  descripcion: "Taladro 750W con maletín",
  categoria: "Herramientas",
  precio: 45990,
  stock: 8,
  imagen: "/img/taladro.jpg",
};

function renderTarjeta(props = {}) {
  return render(
    <MemoryRouter>
      <TarjetaProducto producto={producto} {...props} />
    </MemoryRouter>
  );
}

describe("TarjetaProducto", () => {
  it("muestra la información principal del producto", () => {
    renderTarjeta();

    expect(screen.getByText("Taladro Percutor")).toBeInTheDocument();
    expect(screen.getByText("Taladro 750W con maletín")).toBeInTheDocument();
    expect(screen.getByText("Herramientas")).toBeInTheDocument();
    expect(screen.getByText("Cód: TAL-001")).toBeInTheDocument();
    expect(screen.getByText("$45.990")).toBeInTheDocument();
    expect(screen.getByText("Stock: 8")).toBeInTheDocument();
  });

  it("muestra la imagen con texto alternativo y usa una imagen por defecto si no tiene", () => {
    const { unmount } = renderTarjeta();
    expect(screen.getByRole("img", { name: "Taladro Percutor" })).toHaveAttribute("src", "/img/taladro.jpg");
    unmount();

    render(
      <MemoryRouter>
        <TarjetaProducto producto={{ ...producto, imagen: "" }} />
      </MemoryRouter>
    );
    expect(screen.getByRole("img", { name: "Taladro Percutor" }).getAttribute("src")).toContain("Sin+Imagen");
  });

  it("el enlace Ver Detalle lleva a la página del producto", () => {
    renderTarjeta();

    expect(screen.getByRole("button", { name: "Ver Detalle" })).toHaveAttribute("href", "/productos/7");
  });

  it("al presionar Agregar al Carrito envía el producto", async () => {
    const onAgregarCarrito = vi.fn();
    renderTarjeta({ onAgregarCarrito });

    await userEvent.click(screen.getByRole("button", { name: /Agregar al Carrito/ }));

    expect(onAgregarCarrito).toHaveBeenCalledWith(producto);
  });

  it("sin stock muestra 'Agotado' y bloquea el botón de compra", () => {
    const onAgregarCarrito = vi.fn();
    render(
      <MemoryRouter>
        <TarjetaProducto producto={{ ...producto, stock: 0 }} onAgregarCarrito={onAgregarCarrito} />
      </MemoryRouter>
    );

    expect(screen.getByText("Agotado")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Sin Stock" })).toBeDisabled();
  });

  it("no muestra el botón de compra si no recibe onAgregarCarrito (ej. vendedor)", () => {
    renderTarjeta();

    expect(screen.queryByRole("button", { name: /Agregar al Carrito/ })).not.toBeInTheDocument();
  });
});
