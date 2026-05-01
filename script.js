let myChart = null;

function run() {
  let cores = parseInt(document.getElementById("cores").value);
  let input = document.getElementById("process").value.trim();

  document.getElementById("output").textContent = "";

  if (!input) {
    alert("Enter process burst times!");
    return;
  }

  let values = input.split(",");

  let processes = [];

  for (let i = 0; i < values.length; i++) {
    let val = parseInt(values[i].trim());

    if (isNaN(val) || val <= 0) {
      alert("Invalid burst time!");
      return;
    }

    processes.push({
      id: "P" + (i + 1),
      bt: val
    });
  }

  if (isNaN(cores) || cores <= 0) {
    alert("Enter valid number of cores!");
    return;
  }

  let coreList = [];

  for (let i = 0; i < cores; i++) {
    coreList.push({
      id: i + 1,
      queue: [],
      load: 0
    });
  }

  let mode = document.getElementById("mode").value;

  // Static Load Balancing
  if (mode === "static") {
    processes.forEach((p, i) => {
      coreList[i % cores].queue.push(p);
      coreList[i % cores].load += p.bt;
    });
  }

  // Dynamic Load Balancing
  else {
    processes.forEach(p => {
      let minCore = coreList[0];

      for (let i = 1; i < coreList.length; i++) {
        if (coreList[i].load < minCore.load) {
          minCore = coreList[i];
        }
      }

      minCore.queue.push(p);
      minCore.load += p.bt;
    });
  }

  let output = "";
  let utilization = [];
  let overallTime = 0;

  coreList.forEach(core => {

    if (core.queue.length === 0) return;

    let time = 0;
    output += `Core ${core.id}:\n`;

    core.queue.forEach(p => {
      output += `${p.id} (${time} → ${time + p.bt})\n`;
      time += p.bt;
    });

    output += `Total Time: ${time}\n\n`;

    utilization.push(time);
    overallTime += time;
  });

  let systemTime = utilization.length > 0 ? Math.max(...utilization) : 0;

  output += `Overall Total Time: ${overallTime}\n`;
  output += `System Finish Time: ${systemTime}\n`;

  document.getElementById("output").textContent = output;

  drawChart(utilization);
}

function drawChart(data) {
  if (myChart) {
    myChart.destroy();
  }

  myChart = new Chart(document.getElementById("chart"), {
    type: "bar",
    data: {
      labels: data.map((_, i) => "Core " + (i + 1)),
      datasets: [{
        label: "CPU Load",
        data: data
      }]
    }
  });
}