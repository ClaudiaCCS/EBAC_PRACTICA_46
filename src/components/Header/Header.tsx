
import "./Header.css";

function Header() {
  return (
    <header className="header">
      <div className="header__contenedor">

        {/* Logotipo, teléfonos e idioma */}
        <div className="header__encabezado">
          <a
            className="header__logo"
            href="#inicio"
            aria-label="Hound Express, ir al inicio"
          >
            <img
              src="/img/logo.jpg"
              alt="Logotipo de Hound Express"
            />
          </a>

          <div className="header__telefono">
            <p>
              <span>MX</span> +52(55) 4000 1920
            </p>
          </div>

          <div className="header__telefono">
            <p>
              <span>USA</span> +(95) 6568 3443
            </p>
          </div>

          <div className="header__idioma">
            <select
              name="idioma"
              defaultValue="ES"
              aria-label="Seleccionar idioma"
            >
              <option value="ES">Español</option>
              <option value="EN">English</option>
            </select>
          </div>
        </div>

        {/* Navegación principal */}
        <div className="header__navegacion">
          <nav
            className="header__menu"
            aria-label="Navegación principal"
          >
            <a href="#inicio">Inicio</a>
            <a href="#nosotros">Nosotros</a>
            <a href="#servicios">Servicios</a>
            <a href="#preguntas">Preguntas</a>
            <a href="#noticias">Noticias</a>
            <a href="#blog">Blog</a>
            <a href="#contacto">Contacto</a>
          </nav>

          <nav
            className="header__portales"
            aria-label="Servicios para clientes"
          >
            <a href="#rastreo">
              <span aria-hidden="true">🔎</span>
              {" "}Rastrear paquete
            </a>

            <a href="#portal">Portal Cliente</a>
          </nav>
        </div>

        {/* Banner principal */}
        <section
          className="header__banner"
          aria-labelledby="header-titulo"
        >
          <h1 id="header-titulo">
            Gestión y seguimiento de guías de envío
          </h1>

          <p>
            Contamos con amplia experiencia e infraestructura internacional.
          </p>

          <a href="#contacto">Contáctanos</a>
        </section>

        {/* Accesos a las funcionalidades */}
        <section
          className="header__acciones"
          aria-labelledby="acciones-titulo"
        >
          <h2
            id="acciones-titulo"
            className="header__acciones-titulo"
          >
            Acciones
          </h2>

          <nav
            className="header__acciones-menu"
            aria-label="Accesos a las guías"
          >
            <a href="#registro">Registro Guías</a>
            <a href="#estado">Estado General</a>
            <a href="#listado">Lista Guías</a>
            <a href="#buscador">Busca Guías</a>
          </nav>
        </section>

      </div>
    </header>
  );
}

export default Header;
