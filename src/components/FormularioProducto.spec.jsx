import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import FormularioProducto from "./FormularioProducto";

// Tiempo máximo por prueba: evita fallos por lentitud en la primera ejecución
vi.setConfig({ testTimeout: 20000 });

// Se define fuera del render para que el arreglo no cambie en cada renderizado
const categorias = [
  { id: 1, nombre: "Herramientas" },
  { id: 2, nombre: "Construcción" },
];

// Busca un campo del formulario por su atributo name
const campo = (container, nombre) => container.querySelector(`[name="${nombre}"]`);

// Completa el formulario con datos válidos (fireEvent.change es inmediato y no depende de la velocidad del equipo)
async function completarFormulario(container, datos = {}) {
  const valores = { codigo: "TAL-001", nombre: "Taladro Percutor", precio: "45990", stock: "10", ...datos };
  for (const [nombre, valor] of Object.entries(valores)) {
    fireEvent.change(campo(container, nombre), { target: { value: valor } });
  }
}

describe("FormularioProducto - Panel de Administración", () => {
  describe("Renderizado", () => {
    it("muestra el formulario de creación con todos sus campos", () => {
      const { container } = render(<FormularioProducto categorias={categorias} onGuardar={vi.fn()} />);

      expect(screen.getByText("Agregar Nuevo Producto")).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Crear Producto" })).toBeInTheDocument();
      ["codigo", "nombre", "categoriaId", "precio", "stock", "descripcion", "imagen"].forEach((nombre) =>
        expect(campo(container, nombre)).toBeInTheDocument()
      );
    });

    it("carga las categorías en el selector y selecciona la primera por defecto", () => {
      const { container } = render(<FormularioProducto categorias={categorias} onGuardar={vi.fn()} />);

      expect(screen.getByRole("option", { name: "Herramientas" })).toBeInTheDocument();
      expect(screen.getByRole("option", { name: "Construcción" })).toBeInTheDocument();
      expect(campo(container, "categoriaId")).toHaveValue("1");
    });
  });

  describe("Validaciones", () => {
    it("no guarda si el código está vacío y muestra el error", async () => {
      const onGuardar = vi.fn();
      const { container } = render(<FormularioProducto categorias={categorias} onGuardar={onGuardar} />);

      await completarFormulario(container, { codigo: "" });
      fireEvent.submit(campo(container, "codigo").closest("form"));

      expect(screen.getByRole("alert")).toHaveTextContent("Código, nombre y categoría son obligatorios.");
      expect(onGuardar).not.toHaveBeenCalled();
    });

    it("no guarda si el nombre contiene solo espacios", async () => {
      const onGuardar = vi.fn();
      const { container } = render(<FormularioProducto categorias={categorias} onGuardar={onGuardar} />);

      await completarFormulario(container, { nombre: "   " });
      fireEvent.submit(campo(container, "codigo").closest("form"));

      expect(screen.getByRole("alert")).toHaveTextContent("Código, nombre y categoría son obligatorios.");
      expect(onGuardar).not.toHaveBeenCalled();
    });

    it("no guarda si el precio es 0", async () => {
      const onGuardar = vi.fn();
      const { container } = render(<FormularioProducto categorias={categorias} onGuardar={onGuardar} />);

      await completarFormulario(container, { precio: "0" });
      fireEvent.submit(campo(container, "codigo").closest("form"));

      expect(screen.getByRole("alert")).toHaveTextContent(
        "El precio debe ser mayor a 0 y el stock no puede ser negativo."
      );
      expect(onGuardar).not.toHaveBeenCalled();
    });

    it("no guarda si el stock es negativo", async () => {
      const onGuardar = vi.fn();
      const { container } = render(<FormularioProducto categorias={categorias} onGuardar={onGuardar} />);

      await completarFormulario(container, { stock: "-5" });
      fireEvent.submit(campo(container, "codigo").closest("form"));

      expect(screen.getByRole("alert")).toHaveTextContent("el stock no puede ser negativo");
      expect(onGuardar).not.toHaveBeenCalled();
    });

    it("acepta stock 0 (producto agotado)", async () => {
      const onGuardar = vi.fn();
      const { container } = render(<FormularioProducto categorias={categorias} onGuardar={onGuardar} />);

      await completarFormulario(container, { stock: "0" });
      fireEvent.submit(campo(container, "codigo").closest("form"));

      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
      expect(onGuardar).toHaveBeenCalledTimes(1);
    });
  });

  describe("Creación de producto (CREATE)", () => {
    it("envía los datos con precio, stock y categoría como números", async () => {
      const onGuardar = vi.fn();
      const { container } = render(<FormularioProducto categorias={categorias} onGuardar={onGuardar} />);

      await completarFormulario(container);
      await userEvent.selectOptions(campo(container, "categoriaId"), "2");
      fireEvent.change(campo(container, "descripcion"), { target: { value: "Taladro 750W" } });
      await userEvent.click(screen.getByRole("button", { name: "Crear Producto" }));

      expect(onGuardar).toHaveBeenCalledWith({
        codigo: "TAL-001",
        nombre: "Taladro Percutor",
        descripcion: "Taladro 750W",
        precio: 45990,
        stock: 10,
        imagen: "",
        categoriaId: 2,
      });
    });

    it("limpia el formulario después de guardar", async () => {
      const { container } = render(<FormularioProducto categorias={categorias} onGuardar={vi.fn()} />);

      await completarFormulario(container);
      await userEvent.click(screen.getByRole("button", { name: "Crear Producto" }));

      expect(campo(container, "codigo")).toHaveValue("");
      expect(campo(container, "nombre")).toHaveValue("");
    });
  });

  describe("Edición de producto (UPDATE)", () => {
    const productoEditando = {
      codigo: "MAR-001",
      nombre: "Martillo",
      descripcion: "Martillo carpintero",
      precio: 8990,
      stock: 15,
      imagen: "",
      categoria: { id: 1, nombre: "Herramientas" },
    };

    it("carga los datos del producto y bloquea el código", () => {
      const { container } = render(
        <FormularioProducto
          categorias={categorias}
          productoEditando={productoEditando}
          onGuardar={vi.fn()}
          onCancelarEdicion={vi.fn()}
        />
      );

      expect(screen.getByText("Editar Producto")).toBeInTheDocument();
      expect(campo(container, "codigo")).toHaveValue("MAR-001");
      expect(campo(container, "codigo")).toBeDisabled();
      expect(campo(container, "nombre")).toHaveValue("Martillo");
      expect(campo(container, "precio")).toHaveValue(8990);
      expect(campo(container, "categoriaId")).toHaveValue("1");
    });

    it("guarda los cambios del producto editado", async () => {
      const onGuardar = vi.fn();
      const { container } = render(
        <FormularioProducto
          categorias={categorias}
          productoEditando={productoEditando}
          onGuardar={onGuardar}
          onCancelarEdicion={vi.fn()}
        />
      );

      fireEvent.change(campo(container, "precio"), { target: { value: "7990" } });
      await userEvent.click(screen.getByRole("button", { name: "Guardar Cambios" }));

      expect(onGuardar).toHaveBeenCalledWith(expect.objectContaining({ codigo: "MAR-001", precio: 7990 }));
    });

    it("el botón Cancelar llama a onCancelarEdicion", async () => {
      const onCancelarEdicion = vi.fn();
      render(
        <FormularioProducto
          categorias={categorias}
          productoEditando={productoEditando}
          onGuardar={vi.fn()}
          onCancelarEdicion={onCancelarEdicion}
        />
      );

      await userEvent.click(screen.getByRole("button", { name: "Cancelar" }));
      expect(onCancelarEdicion).toHaveBeenCalledTimes(1);
    });
  });
});
