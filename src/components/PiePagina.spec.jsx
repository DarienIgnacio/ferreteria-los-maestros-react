import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import PiePagina from "./PiePagina";

// Tiempo máximo por prueba: evita fallos por lentitud en la primera ejecución
vi.setConfig({ testTimeout: 20000 });

describe("PiePagina", () => {
  it("usa la etiqueta semántica <footer>", () => {
    render(<PiePagina />);

    expect(screen.getByRole("contentinfo").tagName).toBe("FOOTER");
  });

  it("muestra el nombre de la tienda y la descripción", () => {
    render(<PiePagina />);

    expect(screen.getByRole("heading", { name: "Ferretería Los Maestros" })).toBeInTheDocument();
    expect(screen.getByText(/La Serena y Coquimbo/)).toBeInTheDocument();
  });

  it("tiene un enlace de contacto por correo", () => {
    render(<PiePagina />);

    expect(screen.getByRole("link", { name: "contacto@losmaestros.cl" })).toHaveAttribute(
      "href",
      "mailto:contacto@losmaestros.cl"
    );
  });

  it("indica la asignatura del proyecto", () => {
    render(<PiePagina />);

    expect(screen.getByText(/DSY1104 Desarrollo FullStack II/)).toBeInTheDocument();
  });
});
