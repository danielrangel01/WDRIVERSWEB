import { useState } from "react";
import { C, DEFAULT_RATE } from "../theme/palette.js";
import { fmt, fmtDate, todayStr } from "./_helpers.js";
import { Badge, Btn, Field, Card, Empty } from "../components/UI.jsx";

export default function Cars({ data, actions, toast }) {
  const { cars = [] } = data;
  const [form, setForm] = useState({ plate: "", name: "", rate: String(DEFAULT_RATE), startDate: "" });
  const [busy, setBusy] = useState(false);
  const [editId, setEditId] = useState(null);
  const [edit, setEdit] = useState({});
  const [showInactive, setShowInactive] = useState(false);

  const add = async () => {
    if (!form.plate.trim()) { toast("Ingresa la placa", C.red); return; }
    setBusy(true);
    try {
      await actions.addCar({
        plate: form.plate, name: form.name,
        rate: parseInt(form.rate) || DEFAULT_RATE,
        startDate: form.startDate || null,
      });
      setForm({ plate: "", name: "", rate: String(DEFAULT_RATE), startDate: "" });
      toast("Carro agregado ✓");
    } catch (err) {
      toast(err.message || "Error al agregar", C.red);
    } finally {
      setBusy(false);
    }
  };

  const startEdit = (car) => {
    setEditId(car.id);
    setEdit({ plate: car.plate, name: car.name, startDate: car.startDate || "" });
  };

  const saveEdit = async (id) => {
    setBusy(true);
    try {
      await actions.updateCar(id, {
        plate: edit.plate, name: edit.name,
        startDate: edit.startDate || null,
      });
      setEditId(null);
      toast("Carro actualizado ✓");
    } catch (err) {
      toast(err.message || "Error", C.red);
    } finally {
      setBusy(false);
    }
  };

  const deactivate = async (car) => {
    if (!window.confirm(`¿Desactivar ${car.plate}? Se ocultará pero su historial se conserva.`)) return;
    try { await actions.deactivateCar(car.id); toast("Carro desactivado"); }
    catch (err) { toast(err.message || "Error", C.red); }
  };

  const reactivate = async (car) => {
    try { await actions.reactivateCar(car.id); toast("Carro reactivado ✓"); }
    catch (err) { toast(err.message || "Error", C.red); }
  };

  const active = cars.filter((c) => c.active);
  const inactive = cars.filter((c) => !c.active);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <Card title="🚙 Agregar Carro" accent={C.green}>
        <div style={{ display: "flex", flexDirection: "column", gap: 11 }}>
          <Field label="Placa *" value={form.plate} onChange={(e) => setForm((f) => ({ ...f, plate: e.target.value.toUpperCase() }))} placeholder="ABC123" maxLength={10} />
          <Field label="Conductor" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="Nombre (opcional)" />
          <div style={{ display: "flex", gap: 10 }}>
            <Field label="Tarifa diaria" type="number" inputMode="numeric" value={form.rate} onChange={(e) => setForm((f) => ({ ...f, rate: e.target.value }))} />
            <Field label="Fecha inicio" type="date" value={form.startDate} onChange={(e) => setForm((f) => ({ ...f, startDate: e.target.value }))} />
          </div>
          <Btn onClick={add} color={C.green} disabled={busy} full>+ Agregar Carro</Btn>
        </div>
      </Card>

      <Card title={`Carros Activos (${active.length})`}>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {active.length === 0 && <Empty>Aún no has agregado carros</Empty>}
          {active.map((car) => (
            <div key={car.id} style={{ border: `1px solid ${C.border}`, borderRadius: 10, padding: 12 }}>
              {editId === car.id ? (
                <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
                  <div style={{ display: "flex", gap: 8 }}>
                    <Field label="Placa" value={edit.plate} onChange={(e) => setEdit((x) => ({ ...x, plate: e.target.value.toUpperCase() }))} />
                    <Field label="Conductor" value={edit.name} onChange={(e) => setEdit((x) => ({ ...x, name: e.target.value }))} />
                  </div>
                  <Field label="Inicio" type="date" value={edit.startDate} onChange={(e) => setEdit((x) => ({ ...x, startDate: e.target.value }))} />
                  <div style={{ fontSize: 11, color: C.muted }}>La tarifa se administra en la sección <b>Tarifas</b>.</div>
                  <div style={{ display: "flex", gap: 8 }}>
                    <Btn small onClick={() => saveEdit(car.id)} color={C.green} disabled={busy}>Guardar</Btn>
                    <Btn small outline color={C.muted} onClick={() => setEditId(null)}>Cancelar</Btn>
                  </div>
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 800, color: C.yellow, fontSize: 15 }}>
                        {car.plate}{car.name ? <span style={{ color: C.muted, fontWeight: 400, fontSize: 13 }}> · {car.name}</span> : null}
                      </div>
                      <div style={{ fontSize: 12, color: C.muted, marginTop: 3 }}>
                        {fmt(car.rate)}/día · inicio {car.startDate ? fmtDate(car.startDate) : <span style={{ color: C.red }}>sin definir</span>}
                      </div>
                    </div>
                    <Btn small outline color={C.blue} onClick={() => startEdit(car)}>✏️</Btn>
                    <Btn small outline danger onClick={() => deactivate(car)}>🗑</Btn>
                  </div>
                  <RateSchedule car={car} actions={actions} toast={toast} />
                </div>
              )}
            </div>
          ))}
        </div>
      </Card>

      {inactive.length > 0 && (
        <Card title={`Carros Desactivados (${inactive.length})`}>
          <Btn small outline color={C.muted} onClick={() => setShowInactive((s) => !s)}>
            {showInactive ? "Ocultar" : "Mostrar"}
          </Btn>
          {showInactive && (
            <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 12 }}>
              {inactive.map((car) => (
                <div key={car.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 0", borderBottom: `1px solid ${C.border}`, opacity: 0.7 }}>
                  <div style={{ flex: 1 }}>
                    <span style={{ fontWeight: 700 }}>{car.plate}</span>
                    {car.name && <span style={{ color: C.muted, fontSize: 13 }}> · {car.name}</span>}
                    <Badge color={C.muted}>inactivo</Badge>
                  </div>
                  <Btn small outline color={C.green} onClick={() => reactivate(car)}>Reactivar</Btn>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}
    </div>
  );
}

// Historial de tarifas del carro: cada tarifa rige desde su fecha en adelante.
// Agregar una tarifa nueva NO cambia los días anteriores (el backend conserva la previa).
function RateSchedule({ car, actions, toast }) {
  const [open, setOpen] = useState(false);
  const [desde, setDesde] = useState(car.startDate || todayStr());
  const [valor, setValor] = useState("");
  const [busy, setBusy] = useState(false);

  const list = [...(car.tarifas || [])].sort((a, b) => b.desde.localeCompare(a.desde)); // más reciente primero
  const current = list[0]?.valor ?? car.rate;

  const add = async () => {
    const v = Number(valor);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(desde)) { toast("Ingresa una fecha válida", C.red); return; }
    if (!Number.isFinite(v) || v < 0) { toast("Ingresa una tarifa válida", C.red); return; }
    setBusy(true);
    try {
      await actions.setCarRate(car.id, desde, v);
      setValor("");
      toast("Tarifa guardada ✓");
    } catch (err) {
      toast(err.message || "Error", C.red);
    } finally {
      setBusy(false);
    }
  };

  const remove = async (d) => {
    if (!window.confirm(`¿Eliminar la tarifa con vigencia desde ${fmtDate(d)}?`)) return;
    setBusy(true);
    try {
      await actions.deleteCarRate(car.id, d);
      toast("Tarifa eliminada");
    } catch (err) {
      toast(err.message || "Error", C.red);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ borderTop: `1px solid ${C.border}`, paddingTop: 8 }}>
      <button onClick={() => setOpen((s) => !s)} style={{
        background: "none", border: "none", color: C.muted, cursor: "pointer", padding: 0,
        fontSize: 12, fontWeight: 700, display: "flex", alignItems: "center", gap: 6,
      }}>
        💰 Tarifas{list.length > 0 ? ` (${list.length})` : ""} {open ? "▲" : "▼"}
      </button>

      {open && (
        <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 8 }}>
          <div style={{ fontSize: 11, color: C.muted }}>
            Tarifa vigente: <b style={{ color: C.gold }}>{fmt(current)}/día</b>. Cada tarifa rige desde su fecha en adelante.
          </div>

          {list.length > 0 && (
            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              {list.map((t, i) => (
                <div key={t.desde} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12 }}>
                  <span style={{ color: C.muted, minWidth: 78 }}>{fmtDate(t.desde)}</span>
                  <span style={{ color: C.text, fontWeight: 700, flex: 1 }}>{fmt(t.valor)}/día</span>
                  {i === 0 && <Badge color={C.green}>vigente</Badge>}
                  {car.startDate && t.desde === car.startDate && <Badge color={C.muted}>inicial</Badge>}
                  <Btn small outline danger onClick={() => remove(t.desde)} disabled={busy}>✕</Btn>
                </div>
              ))}
            </div>
          )}

          <div style={{ display: "flex", gap: 8, alignItems: "flex-end" }}>
            <div style={{ flex: "1 1 120px" }}>
              <Field label="Desde" type="date" value={desde} onChange={(e) => setDesde(e.target.value)} />
            </div>
            <div style={{ flex: "1 1 110px" }}>
              <Field label="Tarifa/día" type="number" inputMode="numeric" value={valor} onChange={(e) => setValor(e.target.value)} placeholder={String(current)} />
            </div>
            <Btn small color={C.green} onClick={add} disabled={busy}>+</Btn>
          </div>
        </div>
      )}
    </div>
  );
}
