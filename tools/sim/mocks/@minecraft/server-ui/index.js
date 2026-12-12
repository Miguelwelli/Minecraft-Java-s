// Mock: registra os forms e responde automaticamente
export const shownForms = [];

class Form {
  constructor(kind){ this.kind = kind; this._title=""; this._body=""; this._buttons=[]; this._toggles=[]; }
  title(t){ this._title = t; return this; }
  body(b){ this._body = b; return this; }
  button(label, icon){ this._buttons.push({label, icon}); return this; }
  toggle(label, def){ this._toggles.push({label, def}); return this; }
  submitButton(l){ this._submit = l; return this; }
  async show(player){
    shownForms.push({ kind: this.kind, title: this._title, body: this._body, buttons: this._buttons, toggles: this._toggles, player: player.name });
    return { canceled: true, selection: undefined, formValues: undefined };
  }
}
export class ActionFormData extends Form { constructor(){ super("action"); } }
export class ModalFormData extends Form { constructor(){ super("modal"); } }
export class MessageFormData extends Form {
  constructor(){ super("message"); }
  body(b){ this._body=b; return this; }
  button1(l){ this._b1=l; return this; }
  button2(l){ this._b2=l; return this; }
  async show(){ return { canceled: true, selection: undefined }; }
}
