import { describe, it, expect, beforeEach, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import RutaProtegida from "./RutaProtegida";

// Tiempo máximo por prueba: evita fallos por lentitud en la primera ejecución
vi.setConfig({ testTimeout: 20000 });

function renderRuta(rolesPermitidos) {
  return render(
    <MemoryRouter initialEntries={["/admin"]}>
      <Routes>
        <Route element={<RutaProtegida rolesPermitidos={rolesPermitidos} />}>
          <Route path="/admin" element={<p>Panel Admin</p>} />
        </Route>
        <Route path="/login" element={<p>Página Login</p>} />
        <Route path="/" element={<p>Página Inicio</p>} />
      </Routes>
    </MemoryRouter>
  );
}

const iniciarSesion = (rol) =>
  sessionStorage.setItem("usuario", JSON.stringify({ nombre: "Prueba", rol }));

describe("RutaProtegida", () => {
  beforeEach(() => {
    sessionStorage.clear();
  });

  it("sin sesión redirige al login", () => {
    renderRuta(["ADMIN"]);

    expect(screen.getByText("Página Login")).toBeInTheDocument();
    expect(screen.queryByText("Panel Admin")).not.toBeInTheDocument();
  });

  it("con el rol permitido muestra la página protegida", () => {
    iniciarSesion("ADMIN");
    renderRuta(["ADMIN"]);

    expect(screen.getByText("Panel Admin")).toBeInTheDocument();
  });

  it("con un rol no permitido redirige al inicio", () => {
    iniciarSesion("CLIENTE");
    renderRuta(["ADMIN"]);

    expect(screen.getByText("Página Inicio")).toBeInTheDocument();
    expect(screen.queryByText("Panel Admin")).not.toBeInTheDocument();
  });

  it("permite varios roles (ADMIN y VENDEDOR)", () => {
    iniciarSesion("VENDEDOR");
    renderRuta(["ADMIN", "VENDEDOR"]);

    expect(screen.getByText("Panel Admin")).toBeInTheDocument();
  });

  it("sin lista de roles basta con estar autenticado", () => {
    iniciarSesion("CLIENTE");
    renderRuta(undefined);

    expect(screen.getByText("Panel Admin")).toBeInTheDocument();
  });
});
