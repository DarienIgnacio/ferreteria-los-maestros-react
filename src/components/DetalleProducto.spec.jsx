import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import DetalleProducto from "./DetalleProducto";
import { buscarProducto, listarCategorias } from "../services/tiendaService";

// Se simula el servicio para no depender del backend
vi.mock("../services/tiendaService", () => ({
  buscarProducto: vi.fn(),
  listarCategorias: vi.fn(),
}));

vi.setConfig({ testTimeout: 20000 });

function renderDetalle() {
  return render(
    <MemoryRouter initialEntries={["/productos/1"]}>
      <Routes>
        <Route path="/productos/:codigo" element={<DetalleProducto onAgregarCarrito={vi.fn()} />} />
      </Routes>
    </MemoryRouter>
  );
}

describe("DetalleProducto", () => {
  beforeEach(() => vi.clearAllMocks());

  it("muestra el nombre de la categoría usando categoriaId (como responde el backend)", async () => {
    buscarProducto.mockResolvedValue({
      id: 1, codigo: "TAL-001", nombre: "Taladro Percutor", precio: 45990, stock: 8, categoriaId: 2,
    });
    listarCategorias.mockResolvedValue([{ id: 1, nombre: "Construcción" }, { id: 2, nombre: "Herramientas" }]);

    renderDetalle();

    expect(await screen.findByText("Taladro Percutor")).toBeInTheDocument();
    expect(screen.getByText("Herramientas")).toBeInTheDocument();
    expect(buscarProducto).toHaveBeenCalledWith("1");
  });

  it("muestra el error si el producto no existe", async () => {
    buscarProducto.mockRejectedValue(new Error("Producto no encontrado: 1"));
    listarCategorias.mockResolvedValue([]);

    renderDetalle();

    expect(await screen.findByText("Producto no encontrado: 1")).toBeInTheDocument();
  });
});
