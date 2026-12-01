// Entidad de dominio Car. Lógica pura, sin React ni HTTP.
export class Car {
  constructor({ id, plate, name = "", rate = 0, startDate = null, active = true, tarifas = [] }) {
    this.id = id;
    this.plate = plate;
    this.name = name;
    this.rate = rate;
    this.startDate = startDate;
    this.active = active;
    // Historial de tarifas por fecha de vigencia: [{ desde: "YYYY-MM-DD", valor }].
    this.tarifas = Array.isArray(tarifas) ? tarifas : [];
  }

  get label() {
    return this.name ? `${this.plate} · ${this.name}` : this.plate;
  }

  get hasStart() {
    return !!this.startDate;
  }

  static fromApi(dto) {
    return new Car(dto);
  }
}
