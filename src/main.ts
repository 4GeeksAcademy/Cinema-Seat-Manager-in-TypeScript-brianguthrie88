type Seat = 0 | 1;
type Room = Seat[][];

function createRoom(rows: number, columns: number): Room {
	const room: Room = [];
	for (let row = 0; row < rows; row += 1) {
		const seats: Seat[] = [];
		for (let column = 0; column < columns; column += 1) {
			seats.push(0);
		}
		room.push(seats);
	}
	return room;
}

function reserveSeat(room: Room, rowNumber: number, columnNumber: number): string {
	const rowIndex = rowNumber - 1;
	const columnIndex = columnNumber - 1;
	if (rowIndex < 0 || rowIndex >= room.length || columnIndex < 0 || columnIndex >= room[rowIndex]?.length) {
		return "That seat is outside the seating area.";
	}
	if (room[rowIndex][columnIndex] === 1) {
		return `Row ${rowNumber}, seat ${columnNumber} is already taken.`;
	}
	room[rowIndex][columnIndex] = 1;
	return `Reservation confirmed for row ${rowNumber}, seat ${columnNumber}.`;
}

function countSeats(room: Room): number[] {
	let occupied = 0;
	let available = 0;
	for (const row of room) {
		for (const seat of row) {
			if (seat === 1) {
				occupied += 1;
			} else {
				available += 1;
			}
		}
	}
	return [occupied, available];
}

function findAdjacentAvailableSeats(room: Room): number[] | null {
	for (let row = 0; row < room.length; row += 1) {
		for (let column = 0; column < room[row].length - 1; column += 1) {
			if (room[row][column] === 0 && room[row][column + 1] === 0) {
				return [row + 1, column + 1, column + 2];
			}
		}
	}
	return null;
}

function showRoomInConsole(room: Room): void {
	console.log("     " + Array.from({ length: room[0]?.length ?? 0 }, (_, index) => String(index + 1).padStart(2, " ")).join(" "));
	for (let row = 0; row < room.length; row += 1) {
		const seats = room[row].map((seat) => seat === 1 ? "X" : "L").join("  ");
		console.log(`${String(row + 1).padStart(2, " ")}   ${seats}`);
	}
}

function runConsoleTests(): void {
	console.log("Cinema seat manager — X = occupied, L = available.");
	const emptyRoom = createRoom(8, 10);
	console.log("\nTEST: Empty room");
	showRoomInConsole(emptyRoom);
	console.log(`Adjacent seats: ${JSON.stringify(findAdjacentAvailableSeats(emptyRoom))}`);
	console.log(`Reservation: ${reserveSeat(emptyRoom, 2, 4)}`);
	console.log(`Reservation: ${reserveSeat(emptyRoom, 2, 4)}`);

	const partlyFilledRoom = createRoom(8, 10);
	partlyFilledRoom[0][0] = 1;
	partlyFilledRoom[0][1] = 1;
	partlyFilledRoom[2][4] = 1;
	console.log("\nTEST: Partially filled room");
	showRoomInConsole(partlyFilledRoom);
	console.log(`Seat counts (occupied, available): ${countSeats(partlyFilledRoom).join(", ")}`);
	console.log(`Adjacent seats (row, first, second): ${JSON.stringify(findAdjacentAvailableSeats(partlyFilledRoom))}`);

	const nearlyFullRoom = createRoom(8, 10);
	for (let row = 0; row < nearlyFullRoom.length; row += 1) {
		for (let column = 0; column < nearlyFullRoom[row].length; column += 1) {
			nearlyFullRoom[row][column] = 1;
		}
	}
	nearlyFullRoom[0][1] = 0;
	nearlyFullRoom[2][4] = 0;
	nearlyFullRoom[4][7] = 0;
	nearlyFullRoom[6][9] = 0;
	console.log("\nTEST: Nearly full room with scattered single seats");
	showRoomInConsole(nearlyFullRoom);
	console.log(`Seat counts (occupied, available): ${countSeats(nearlyFullRoom).join(", ")}`);
	const nearlyFullPair = findAdjacentAvailableSeats(nearlyFullRoom);
	console.log(`Adjacent seats: ${nearlyFullPair === null ? "No adjacent available seats found." : JSON.stringify(nearlyFullPair)}`);

	const fullRoom = createRoom(8, 10);
	for (let row = 0; row < fullRoom.length; row += 1) {
		for (let column = 0; column < fullRoom[row].length; column += 1) {
			fullRoom[row][column] = 1;
		}
	}
	console.log("\nTEST: Full room");
	showRoomInConsole(fullRoom);
	console.log(`Seat counts (occupied, available): ${countSeats(fullRoom).join(", ")}`);
	console.log(`Adjacent seats: ${findAdjacentAvailableSeats(fullRoom) === null ? "No adjacent available seats found." : "Pair found."}`);
	console.log(`Reservation: ${reserveSeat(fullRoom, 8, 10)}`);
}

if (typeof document === "undefined") {
	runConsoleTests();
} else {
const room = createRoom(8, 10);
const seatMap = document.querySelector<HTMLDivElement>("#seat-map");
const app = document.querySelector<HTMLElement>("#app");
if (!seatMap || !app) {
	throw new Error("The page is missing the cinema seat-map elements.");
}

function updateMessage(message: string, isError = false): void {
	const messageBox = document.querySelector<HTMLParagraphElement>("#message");
	if (!messageBox) {
		return;
	}
	messageBox.textContent = message;
	messageBox.className = `mt-5 min-h-7 text-center text-sm font-semibold ${isError ? "text-rose-300" : "text-emerald-300"}`;
}

function render(): void {
	const [occupied, available] = countSeats(room);
	const adjacent = findAdjacentAvailableSeats(room);
	const seatButtons = room.map((row, rowIndex) => `
		<div class="grid grid-cols-[2rem_repeat(10,minmax(2.45rem,1fr))] items-center gap-2" aria-label="Row ${rowIndex + 1}">
			<span class="text-center text-[0.7rem] font-bold text-slate-500">${String(rowIndex + 1).padStart(2, "0")}</span>
			${row.map((seat, columnIndex) => `
				<button
					type="button"
					class="aspect-[1.08] cursor-${seat === 1 ? "not-allowed" : "pointer"} rounded-t-[0.55rem] rounded-b-[0.35rem] border text-[0.65rem] font-bold transition duration-150 ${seat === 1 ? "border-amber-400 bg-amber-400 text-neutral-900" : "border-[#3b4253] bg-[#202637] text-slate-300 hover:-translate-y-0.5 hover:border-amber-300 hover:bg-[#3b3526] hover:text-amber-200"}"
					data-row="${rowIndex + 1}"
					data-column="${columnIndex + 1}"
					aria-label="Row ${rowIndex + 1}, seat ${columnIndex + 1}, ${seat === 1 ? "occupied" : "available"}"
					aria-pressed="${seat === 1}"
					${seat === 1 ? "disabled" : ""}
				>${String(columnIndex + 1).padStart(2, "0")}</button>
			`).join("")}
		</div>
	`).join("");
	const adjacentMessage = adjacent === null
		? "No adjacent available seats found."
		: `First pair: row ${adjacent[0]}, seats ${adjacent[1]} and ${adjacent[2]}.`;
	seatMap!.innerHTML = seatButtons;
	document.querySelector<HTMLElement>("#available-count")!.textContent = String(available);
	document.querySelector<HTMLElement>("#occupied-count")!.textContent = String(occupied);
	document.querySelector<HTMLElement>("#adjacent-message")!.textContent = adjacentMessage;
	seatMap!.querySelectorAll<HTMLButtonElement>("button:not(:disabled)").forEach((button) => {
		button.addEventListener("click", () => {
			const rowNumber = Number(button.dataset.row);
			const columnNumber = Number(button.dataset.column);
			const result = reserveSeat(room, rowNumber, columnNumber);
			updateMessage(result, !result.startsWith("Reservation confirmed"));
			render();
		});
	});
	document.querySelector<HTMLButtonElement>("#reset-button")!.onclick = () => {
		for (let row = 0; row < room.length; row += 1) {
			for (let column = 0; column < room[row].length; column += 1) {
				room[row][column] = 0;
			}
		}
		updateMessage("All seats are available again.");
		render();
	};
}

render();
}
