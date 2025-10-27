import { useState, useEffect } from 'react';
import { Navbar } from "../../componentes/Navbar/Navbar";
import { Footer } from "../../componentes/Footer/Footer";
import './DetalleProducto.css';

const API_BASE_URL = 'http://localhost:8080/api';

export function DetalleProducto() {
    const [producto, setProducto] = useState(null);
    const [cantidad, setCantidad] = useState(1);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const id = window.location.pathname.split('/').pop();
        cargarProducto(id);
    }, []);

    const cargarProducto = async (id) => {
        try {
            const response = await fetch(`${API_BASE_URL}/productos/${id}`);
            const data = await response.json();
            setProducto(data);
        } catch (error) {
            console.error('Error al cargar producto:', error);
        } finally {
            setLoading(false);
        }
    };

    const agregarAlCarrito = () => {
        if (!producto || producto.precio <= 0) return;

        const carrito = JSON.parse(localStorage.getItem("carrito") || "[]");
        const index = carrito.findIndex(item => item.nombre === producto.nombre);

        if (index !== -1) {
            carrito[index].cantidad += cantidad;
            carrito[index].subtotal = carrito[index].precio * carrito[index].cantidad;
        } else {
            carrito.push({
                nombre: producto.nombre,
                precio: producto.precio,
                cantidad: cantidad,
                subtotal: producto.precio * cantidad
            });
        }

        localStorage.setItem("carrito", JSON.stringify(carrito));
        alert(`${producto.nombre} añadido al carrito (${cantidad} unidad${cantidad > 1 ? 'es' : ''})`);
    };

    const contactarVentas = () => {
        alert(`Para consultar precios y disponibilidad de ${producto?.nombre}, contáctanos a través de nuestros canales de atención.`);
    };

    if (loading) {
        return (
            <div className="container">
                <Navbar />
                <div className="text-center mt-5">
                    <div className="spinner-border text-primary" role="status">
                        <span className="visually-hidden">Cargando...</span>
                    </div>
                </div>
                <Footer />
            </div>
        );
    }

    if (!producto) {
        return (
            <div className="container">
                <Navbar />
                <div className="alert alert-warning">Producto no encontrado</div>
                <Footer />
            </div>
        );
    }

    return (
        <>
            <div className="container">
                <Navbar />

                <div className="detalle-content">
                    <h1 className="detalle-title">{producto.nombre}</h1>

                    <div className="detalle-container">
                        <div className="detalle-imagen-col">
                            <img 
                                src={`/img/${producto.imagen}`} 
                                alt={producto.nombre}
                                className="producto-imagen"
                            />
                        </div>

                        <div className="detalle-info-col">
                            <div className="info-producto">
                                <p>
                                    <strong>Precio: </strong>
                                    {producto.precio > 0 ? (
                                        <span className="precio-display">
                                            ${producto.precio.toLocaleString('es-CL')}
                                        </span>
                                    ) : (
                                        <span className="precio-display">Consultar precio</span>
                                    )}
                                </p>
                                <p><strong>Descripción: </strong>{producto.descripcion}</p>
                                <p><strong>Stock: </strong>{producto.stock} unidades</p>
                                <p><strong>Categoría: </strong>{producto.categoria.nombre}</p>
                            </div>

                            {producto.precio > 0 && producto.stock > 0 ? (
                                <div className="compra-section">
                                    <h4>Agregar al Carrito</h4>
                                    <div className="cantidad-control">
                                        <label htmlFor="cantidad">Cantidad:</label>
                                        <select 
                                            id="cantidad" 
                                            value={cantidad}
                                            onChange={(e) => setCantidad(parseInt(e.target.value))}
                                            className="form-select cantidad-select"
                                        >
                                            {/* ✅ CORRECCIÓN: spread operator correcto */}
                                            {[...Array(Math.min(10, producto?.stock ?? 0))].map((_, i) => (
                                                <option key={i + 1} value={i + 1}>{i + 1}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <button onClick={agregarAlCarrito} className="btn-comprar">
                                        Comprar
                                    </button>
                                </div>
                            ) : (
                                <div className="sin-precio-section">
                                    <h5>Producto sin precio definido</h5>
                                    <p>Para consultar precios y disponibilidad, por favor contáctanos.</p>
                                    <button className="btn-detalle" onClick={contactarVentas}>
                                        Contactar Ventas
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="navegacion">
                        <a href="/catalogo">← Volver a Productos</a>
                        <a href="/carrito">Ver Carrito 🛒</a>
                    </div>
                </div>

                <Footer />
            </div>
        </>
    );
}