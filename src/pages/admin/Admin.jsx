import { useState, useEffect } from "react";
import {
  Container,
  Alert,
  Spinner,
  Card,
  Form,
  Button,
  Table,
  Row,
  Col,
} from "react-bootstrap";
import FormularioProducto from "../../components/FormularioProducto";
import TablaInventario from "../../components/TablaInventario";
import {
  listarProductos,
  listarCategorias,
  crearProducto,
  actualizarProducto,
  eliminarProducto,
  crearCategoria,
  actualizarCategoria,
  eliminarCategoria,
} from "../../services/tiendaService";

export default function Admin() {
  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [productoEditando, setProductoEditando] = useState(null);

  // Estados para gestión de categorías
  const [nombreCategoria, setNombreCategoria] = useState("");
  const [categoriaEditando, setCategoriaEditando] = useState(null);

  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  const cargarDatos = async () => {
    try {
      setError("");
      const [prodsData, catsData] = await Promise.all([
        listarProductos(),
        listarCategorias(),
      ]);
      setProductos(prodsData);
      setCategorias(catsData);
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  // --- Handlers de Productos ---
  const handleGuardarProducto = async (payload) => {
    try {
      setError("");
      if (productoEditando) {
        await actualizarProducto(productoEditando.id, payload);
        setProductoEditando(null);
      } else {
        await crearProducto(payload);
      }
      await cargarDatos();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleEliminarProducto = async (codigo) => {
    const prod = productos.find((p) => p.codigo === codigo);
    if (!prod) return;

    if (window.confirm(`¿Estás seguro de eliminar "${prod.nombre}" del inventario?`)) {
      try {
        setError("");
        await eliminarProducto(prod.id);
        await cargarDatos();
      } catch (err) {
        setError(err.message);
      }
    }
  };

  // --- Handlers de Categorías ---
  const handleGuardarCategoria = async (e) => {
    e.preventDefault();
    if (!nombreCategoria.trim()) {
      setError("El nombre de la categoría es obligatorio.");
      return;
    }

    try {
      setError("");
      if (categoriaEditando) {
        await actualizarCategoria(categoriaEditando.id, {
          nombre: nombreCategoria.trim(),
        });
        setCategoriaEditando(null);
      } else {
        await crearCategoria({ nombre: nombreCategoria.trim() });
      }
      setNombreCategoria("");
      await cargarDatos();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleEditarCategoria = (cat) => {
    setCategoriaEditando(cat);
    setNombreCategoria(cat.nombre);
  };

  const handleCancelarEdicionCategoria = () => {
    setCategoriaEditando(null);
    setNombreCategoria("");
  };

  const handleEliminarCategoria = async (cat) => {
    if (window.confirm(`¿Estás seguro de eliminar la categoría "${cat.nombre}"?`)) {
      try {
        setError("");
        await eliminarCategoria(cat.id);
        await cargarDatos();
      } catch (err) {
        setError(err.message);
      }
    }
  };

  if (cargando) {
    return (
      <Container className="py-5 text-center">
        <Spinner animation="border" />
      </Container>
    );
  }

  // Normalizamos categoria para TablaInventario cruzando categoriaId
  const productosTabla = productos.map((p) => ({
    ...p,
    categoria:
      p.categoria?.nombre ||
      categorias.find((c) => c.id === p.categoriaId)?.nombre ||
      "Sin categoría",
  }));

  return (
    <Container className="py-4">
      <div className="border-bottom pb-3 mb-4">
        <h1 className="h2 text-dark">Panel de Administración</h1>
        <p className="text-muted mb-0">
          Gestiona el catálogo, precios y disponibilidad de herramientas en tiempo real.
        </p>
      </div>

      {error && <Alert variant="danger">{error}</Alert>}

      <FormularioProducto
        categorias={categorias}
        productoEditando={productoEditando}
        onGuardar={handleGuardarProducto}
        onCancelarEdicion={() => setProductoEditando(null)}
      />

      <TablaInventario
        productos={productosTabla}
        onEditar={(prodTabla) => {
          const original = productos.find((p) => p.id === prodTabla.id);
          setProductoEditando(original);
        }}
        onEliminar={handleEliminarProducto}
      />

      {/* Sección de Gestión de Categorías */}
      <Card className="shadow-sm border-0 mt-5">
        <Card.Header className="bg-dark text-white fw-bold">
          Gestión de Categorías ({categorias.length})
        </Card.Header>
        <Card.Body>
          <Form onSubmit={handleGuardarCategoria} className="mb-4">
            <Row className="g-2 align-items-end">
              <Col md={6}>
                <Form.Group>
                  <Form.Label>
                    {categoriaEditando ? "Editar Categoría" : "Nueva Categoría"}
                  </Form.Label>
                  <Form.Control
                    type="text"
                    placeholder="Ej: Herramientas Eléctricas"
                    value={nombreCategoria}
                    onChange={(e) => setNombreCategoria(e.target.value)}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md="auto" className="d-flex gap-2">
                <Button
                  type="submit"
                  variant={categoriaEditando ? "warning" : "success"}
                >
                  {categoriaEditando ? "Guardar Cambios" : "Crear Categoría"}
                </Button>
                {categoriaEditando && (
                  <Button variant="secondary" onClick={handleCancelarEdicionCategoria}>
                    Cancelar
                  </Button>
                )}
              </Col>
            </Row>
          </Form>

          <Table responsive striped hover className="align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>ID</th>
                <th>Nombre</th>
                <th className="text-end">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {categorias.length === 0 ? (
                <tr>
                  <td colSpan={3} className="text-center text-muted py-3">
                    No hay categorías registradas.
                  </td>
                </tr>
              ) : (
                categorias.map((cat) => (
                  <tr key={cat.id}>
                    <td>{cat.id}</td>
                    <td>{cat.nombre}</td>
                    <td className="text-end">
                      <Button
                        variant="outline-primary"
                        size="sm"
                        className="me-2"
                        onClick={() => handleEditarCategoria(cat)}
                      >
                        Editar
                      </Button>
                      <Button
                        variant="outline-danger"
                        size="sm"
                        onClick={() => handleEliminarCategoria(cat)}
                      >
                        Eliminar
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </Table>
        </Card.Body>
      </Card>
    </Container>
  );
}