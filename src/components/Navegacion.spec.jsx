import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import Navegacion from "./Navegacion";

// Tiempo máximo por prueba: evita fallos por lentitud en la primera ejecución
vi.setConfig({ testTimeout: 20000 });

const admin = { nombre: "Administrador", rol: "ADMIN" };
const vendedor = { nombre: "Vendedor", rol: "VENDEDOR" };
const cliente = { nombre: "Pedro Cliente", rol: "CLIENTE" };

function renderNav(props = {}) {
  return render(
    <MemoryRouter initialEntries={["/"]}>
      <Navegacion {...props} />
      <Routes>
        <Route path="/" element={<p>Página Inicio</p>} />
        <Route path="/login" element={<p>Página Login</p>} />
      </Routes>
    </MemoryRouter>
  );
}

describe("Navegacion", () => {
  it("sin sesión muestra el menú público y los enlaces de Login y Registro", () => {
    renderNav();

    ["Inicio", "Productos", "Nosotros", "Contacto", "Login", "Registrarse"].forEach((texto) =>
      expect(screen.getByRole("link", { name: texto })).toBeInTheDocument()
    );
    expect(screen.queryByRole("button", { name: "Salir" })).not.toBeInTheDocument();
  });

  it("los enlaces apuntan a la ruta correcta", () => {
    renderNav();

    expect(screen.getByRole("link", { name: "Productos" })).toHaveAttribute("href", "/productos");
    expect(screen.getByRole("link", { name: "Login" })).toHaveAttribute("href", "/login");
    expect(screen.getByRole("link", { name: /Carrito/ })).toHaveAttribute("href", "/carrito");
  });

  it("muestra la cantidad de productos del carrito solo si es mayor a 0", () => {
    const { unmount } = renderNav({ totalCarrito: 0 });
    expect(screen.getByRole("link", { name: /Carrito/ })).not.toHaveTextContent("(");
    unmount();

    renderNav({ totalCarrito: 3 });
    expect(screen.getByRole("link", { name: /Carrito/ })).toHaveTextContent("Carrito (3)");
  });

  it("un CLIENTE ve su rol y el botón Salir, pero no el Inventario", () => {
    renderNav({ usuario: cliente });

    expect(screen.getByText("CLIENTE")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Salir" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Inventario" })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Login" })).not.toBeInTheDocument();
  });

  it("un ADMIN ve los enlaces de Inventario y Órdenes", () => {
    renderNav({ usuario: admin });

    expect(screen.getByRole("link", { name: "Inventario" })).toHaveAttribute("href", "/admin");
    expect(screen.getByRole("link", { name: "Órdenes" })).toHaveAttribute("href", "/vendedor/ordenes");
    expect(screen.getByText("ADMIN")).toBeInTheDocument();
  });

  it("un VENDEDOR ve solo Productos y Órdenes, sin carrito", () => {
    renderNav({ usuario: vendedor });

    expect(screen.getByRole("link", { name: "Productos" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Órdenes" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Inicio" })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /Carrito/ })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Ferretería Los Maestros" })).toHaveAttribute("href", "/vendedor/ordenes");
  });

  it("al presionar Salir cierra la sesión y redirige al login", async () => {
    const onLogout = vi.fn();
    renderNav({ usuario: cliente, onLogout });

    await userEvent.click(screen.getByRole("button", { name: "Salir" }));

    expect(onLogout).toHaveBeenCalledTimes(1);
    expect(screen.getByText("Página Login")).toBeInTheDocument();
  });
});
