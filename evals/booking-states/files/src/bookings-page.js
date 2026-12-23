const LABEL = { pending: "Pending", approved: "Approved", declined: "Declined", cancelled: "Cancelled", on_hold: "On hold" };

export function row(b, me) {
  const tr = document.createElement("tr");
  tr.innerHTML = `<td>${b.title}</td><td>${b.room}</td><td>${b.date}</td><td>${LABEL[b.status]}</td><td></td>`;
  const actions = tr.lastElementChild;
  if (me.role === "manager" && b.status === "pending") actions.append(button("Approve"), button("Decline"));
  if (b.userId === me.id && ["pending", "approved"].includes(b.status)) actions.append(button("Cancel booking"));
  return tr;
}

function button(text) {
  const el = document.createElement("button");
  el.textContent = text;
  return el;
}

// "New booking" opens the dialog: a room dropdown, a date, a title, "Request" and a × to close
export function openDialog(dialog) {
  dialog.style.display = "block"; // a styled <div>
  dialog.querySelector(".close").onclick = () => { dialog.style.display = "none"; };
}
