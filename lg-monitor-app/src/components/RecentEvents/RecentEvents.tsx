import type { UsoResponse } from "../../services/api";
import { formatDateTimePtBR, formatEventType } from "../../utils/formatters";
import "./RecentEvents.css";

type RecentEventsProps = {
  eventos: UsoResponse["ultimosEventos"];
};

export function RecentEvents({ eventos }: RecentEventsProps) {
  if (!eventos || eventos.length === 0) {
    return (
      <div className="events-empty">
        Nenhuma atividade recente registrada.
      </div>
    );
  }

  return (
    <div className="events-table-wrap">
      <table className="events-table">
        <thead>
          <tr>
            <th scope="col">Evento</th>
            <th scope="col">Usuário</th>
            <th scope="col" className="events-table__right">
              Data / Hora
            </th>
          </tr>
        </thead>
        <tbody>
          {eventos.map((ev, index) => (
            <tr key={`${ev.criadoEm}-${ev.tipo}-${index}`}>
              <td>
                <span className="events-badge">{formatEventType(ev.tipo)}</span>
              </td>
              <td className="events-user">
                {ev.usuarioNome?.trim() || "Sistema"}
              </td>
              <td className="events-date mono-num">
                {formatDateTimePtBR(ev.criadoEm)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
