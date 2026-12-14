/*
   Licensed to the Apache Software Foundation (ASF) under one or more
   contributor license agreements.  See the NOTICE file distributed with
   this work for additional information regarding copyright ownership.
   The ASF licenses this file to You under the Apache License, Version 2.0
   (the "License"); you may not use this file except in compliance with
   the License.  You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.
*/
var showControllersOnly = false;
var seriesFilter = "";
var filtersOnlySampleSeries = true;

/*
 * Add header in statistics table to group metrics by category
 * format
 *
 */
function summaryTableHeader(header) {
    var newRow = header.insertRow(-1);
    newRow.className = "tablesorter-no-sort";
    var cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Requests";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 3;
    cell.innerHTML = "Executions";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 7;
    cell.innerHTML = "Response Times (ms)";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Throughput";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 2;
    cell.innerHTML = "Network (KB/sec)";
    newRow.appendChild(cell);
}

/*
 * Populates the table identified by id parameter with the specified data and
 * format
 *
 */
function createTable(table, info, formatter, defaultSorts, seriesIndex, headerCreator) {
    var tableRef = table[0];

    // Create header and populate it with data.titles array
    var header = tableRef.createTHead();

    // Call callback is available
    if(headerCreator) {
        headerCreator(header);
    }

    var newRow = header.insertRow(-1);
    for (var index = 0; index < info.titles.length; index++) {
        var cell = document.createElement('th');
        cell.innerHTML = info.titles[index];
        newRow.appendChild(cell);
    }

    var tBody;

    // Create overall body if defined
    if(info.overall){
        tBody = document.createElement('tbody');
        tBody.className = "tablesorter-no-sort";
        tableRef.appendChild(tBody);
        var newRow = tBody.insertRow(-1);
        var data = info.overall.data;
        for(var index=0;index < data.length; index++){
            var cell = newRow.insertCell(-1);
            cell.innerHTML = formatter ? formatter(index, data[index]): data[index];
        }
    }

    // Create regular body
    tBody = document.createElement('tbody');
    tableRef.appendChild(tBody);

    var regexp;
    if(seriesFilter) {
        regexp = new RegExp(seriesFilter, 'i');
    }
    // Populate body with data.items array
    for(var index=0; index < info.items.length; index++){
        var item = info.items[index];
        if((!regexp || filtersOnlySampleSeries && !info.supportsControllersDiscrimination || regexp.test(item.data[seriesIndex]))
                &&
                (!showControllersOnly || !info.supportsControllersDiscrimination || item.isController)){
            if(item.data.length > 0) {
                var newRow = tBody.insertRow(-1);
                for(var col=0; col < item.data.length; col++){
                    var cell = newRow.insertCell(-1);
                    cell.innerHTML = formatter ? formatter(col, item.data[col]) : item.data[col];
                }
            }
        }
    }

    // Add support of columns sort
    table.tablesorter({sortList : defaultSorts});
}

$(document).ready(function() {

    // Customize table sorter default options
    $.extend( $.tablesorter.defaults, {
        theme: 'blue',
        cssInfoBlock: "tablesorter-no-sort",
        widthFixed: true,
        widgets: ['zebra']
    });

    var data = {"OkPercent": 100.0, "KoPercent": 0.0};
    var dataset = [
        {
            "label" : "FAIL",
            "data" : data.KoPercent,
            "color" : "#FF6347"
        },
        {
            "label" : "PASS",
            "data" : data.OkPercent,
            "color" : "#9ACD32"
        }];
    $.plot($("#flot-requests-summary"), dataset, {
        series : {
            pie : {
                show : true,
                radius : 1,
                label : {
                    show : true,
                    radius : 3 / 4,
                    formatter : function(label, series) {
                        return '<div style="font-size:8pt;text-align:center;padding:2px;color:white;">'
                            + label
                            + '<br/>'
                            + Math.round10(series.percent, -2)
                            + '%</div>';
                    },
                    background : {
                        opacity : 0.5,
                        color : '#000'
                    }
                }
            }
        },
        legend : {
            show : true
        }
    });

    // Creates APDEX table
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.010624514122829748, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.0, 500, 1500, "TG4 - POST /keranjang/tambah/{product}"], "isController": false}, {"data": [0.0, 500, 1500, "TG2 - GET /order-items (Filter + Paginasi)"], "isController": false}, {"data": [0.0, 500, 1500, "TG2 - GET /order-items (Filter + Paginasi)-1"], "isController": false}, {"data": [0.005555555555555556, 500, 1500, "TG1 - POST /login"], "isController": false}, {"data": [0.0, 500, 1500, "TG4 - GET /checkout"], "isController": false}, {"data": [0.0, 500, 1500, "TG3 - GET /reports (Laporan Bulanan)"], "isController": false}, {"data": [0.0020833333333333333, 500, 1500, "TG2 - GET /order-items (Filter + Paginasi)-0"], "isController": false}, {"data": [0.014705882352941176, 500, 1500, "TG4 - POST /login (Pelanggan)-0"], "isController": false}, {"data": [0.0, 500, 1500, "TG4 - POST /checkout"], "isController": false}, {"data": [0.004132231404958678, 500, 1500, "TG3 - POST /login (Admin)"], "isController": false}, {"data": [0.014705882352941176, 500, 1500, "TG4 - POST /login (Pelanggan)-1"], "isController": false}, {"data": [0.026041666666666668, 500, 1500, "TG1 - GET /login"], "isController": false}, {"data": [0.004132231404958678, 500, 1500, "TG3 - POST /login (Admin)-1"], "isController": false}, {"data": [0.01652892561983471, 500, 1500, "TG3 - POST /login (Admin)-0"], "isController": false}, {"data": [0.0, 500, 1500, "TG4 - GET /checkout-1"], "isController": false}, {"data": [0.0, 500, 1500, "TG4 - GET /checkout-0"], "isController": false}, {"data": [0.0, 500, 1500, "TG3 - GET /reports (Laporan Bulanan)-0"], "isController": false}, {"data": [0.0, 500, 1500, "TG4 - GET /katalog"], "isController": false}, {"data": [0.0, 500, 1500, "TG4 - POST /checkout-1"], "isController": false}, {"data": [0.0, 500, 1500, "TG4 - POST /checkout-0"], "isController": false}, {"data": [0.0033333333333333335, 500, 1500, "TG2 - POST /login (Admin)"], "isController": false}, {"data": [0.0, 500, 1500, "TG4 - GET /katalog-0"], "isController": false}, {"data": [0.0, 500, 1500, "TG4 - POST /keranjang/tambah/{product}-0"], "isController": false}, {"data": [0.036163522012578615, 500, 1500, "TG2 - GET /login"], "isController": false}, {"data": [0.0, 500, 1500, "TG3 - GET /reports (Laporan Bulanan)-1"], "isController": false}, {"data": [0.0, 500, 1500, "TG4 - GET /katalog-1"], "isController": false}, {"data": [0.0, 500, 1500, "TG4 - POST /keranjang/tambah/{product}-1"], "isController": false}, {"data": [0.014705882352941176, 500, 1500, "TG4 - POST /login (Pelanggan)"], "isController": false}, {"data": [0.01, 500, 1500, "TG2 - POST /login (Admin)-1"], "isController": false}, {"data": [0.031496062992125984, 500, 1500, "TG3 - GET /login"], "isController": false}, {"data": [0.015, 500, 1500, "TG2 - POST /login (Admin)-0"], "isController": false}, {"data": [0.008333333333333333, 500, 1500, "TG1 - POST /login-1"], "isController": false}, {"data": [0.0641025641025641, 500, 1500, "TG4 - GET /login"], "isController": false}, {"data": [0.011111111111111112, 500, 1500, "TG1 - POST /login-0"], "isController": false}]}, function(index, item){
        switch(index){
            case 0:
                item = item.toFixed(3);
                break;
            case 1:
            case 2:
                item = formatDuration(item);
                break;
        }
        return item;
    }, [[0, 0]], 3);

    // Create statistics table
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 3859, 0, 0.0, 9824.588235294128, 446, 18772, 8724.0, 17239.0, 17729.0, 18250.800000000003, 29.157977453380482, 423.7682833561897, 55.91468904422431], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["TG4 - POST /keranjang/tambah/{product}", 22, 0, 0.0, 16527.636363636368, 8616, 18479, 16967.5, 18099.0, 18423.35, 18479.0, 0.18273335880525607, 3.7344345700367128, 0.617260437604864], "isController": false}, {"data": ["TG2 - GET /order-items (Filter + Paginasi)", 240, 0, 0.0, 16156.429166666669, 3221, 18727, 16968.5, 17956.0, 18184.5, 18468.3, 1.8765833672160885, 38.85663782722923, 6.218648779341163], "isController": false}, {"data": ["TG2 - GET /order-items (Filter + Paginasi)-1", 240, 0, 0.0, 8149.866666666665, 1778, 9767, 8579.5, 9244.5, 9375.85, 9570.0, 1.898088466739954, 34.38987824553356, 3.388384489453746], "isController": false}, {"data": ["TG1 - POST /login", 180, 0, 0.0, 15621.22777777778, 1049, 18772, 17065.0, 18044.9, 18161.0, 18413.17, 1.3788031988234213, 28.682584961565862, 4.942663869323927], "isController": false}, {"data": ["TG4 - GET /checkout", 20, 0, 0.0, 17072.449999999997, 15680, 18331, 17303.0, 17774.7, 18303.8, 18331.0, 0.24722490049197757, 5.059660390244506, 0.7969623012929863], "isController": false}, {"data": ["TG3 - GET /reports (Laporan Bulanan)", 98, 0, 0.0, 16010.091836734691, 3613, 18552, 16898.5, 17830.8, 18114.05, 18552.0, 0.7630615899711904, 15.67778592910535, 2.4248070446936074], "isController": false}, {"data": ["TG2 - GET /order-items (Filter + Paginasi)-0", 240, 0, 0.0, 8006.3416666666635, 1359, 10087, 8574.5, 9121.9, 9293.85, 9784.45, 1.9417161534603, 5.024949029950972, 2.9682200100928786], "isController": false}, {"data": ["TG4 - POST /login (Pelanggan)-0", 34, 0, 0.0, 7029.411764705882, 547, 9697, 8672.0, 9377.0, 9523.75, 9697.0, 0.26948623242394937, 0.7352973958911275, 0.44707964110774695], "isController": false}, {"data": ["TG4 - POST /checkout", 20, 0, 0.0, 17018.700000000004, 15330, 18010, 17152.0, 17658.6, 17992.45, 18010.0, 0.2510386725074998, 5.130357714418406, 0.840881490918676], "isController": false}, {"data": ["TG3 - POST /login (Admin)", 121, 0, 0.0, 15205.363636363638, 1131, 18520, 16842.0, 17945.6, 18168.8, 18493.6, 0.9267201764597758, 19.256593666710064, 3.302345628810275], "isController": false}, {"data": ["TG4 - POST /login (Pelanggan)-1", 34, 0, 0.0, 6819.411764705883, 761, 9450, 8151.0, 9324.5, 9438.0, 9450.0, 0.26257867706684174, 4.745859197011236, 0.5056690929451287], "isController": false}, {"data": ["TG1 - GET /login", 192, 0, 0.0, 7234.807291666668, 488, 9851, 8413.0, 9094.7, 9251.15, 9669.649999999998, 1.5050442498687004, 26.983503304042454, 0.17490260325622595], "isController": false}, {"data": ["TG3 - POST /login (Admin)-1", 121, 0, 0.0, 7700.380165289258, 625, 9793, 8501.0, 9365.6, 9560.499999999998, 9786.84, 0.93032553705156, 16.811273181252016, 1.773433055004536], "isController": false}, {"data": ["TG3 - POST /login (Admin)-0", 121, 0, 0.0, 7504.818181818182, 505, 9976, 8372.0, 9230.6, 9459.099999999999, 9935.960000000001, 0.9613703897919944, 2.6043373645341723, 1.593208546364272], "isController": false}, {"data": ["TG4 - GET /checkout-1", 20, 0, 0.0, 8675.55, 7412, 9528, 8767.0, 9477.6, 9526.25, 9528.0, 0.2775464890369137, 5.006407420899251, 0.4510130446849847], "isController": false}, {"data": ["TG4 - GET /checkout-0", 20, 0, 0.0, 8396.800000000001, 7285, 9327, 8463.0, 9011.300000000001, 9311.85, 9327.0, 0.27662899901796706, 0.6715817300377598, 0.44222819471915237], "isController": false}, {"data": ["TG3 - GET /reports (Laporan Bulanan)-0", 98, 0, 0.0, 7956.153061224491, 1813, 9698, 8523.5, 9151.9, 9336.449999999999, 9698.0, 0.7874964843906948, 1.9518223411949054, 1.1827828056571177], "isController": false}, {"data": ["TG4 - GET /katalog", 26, 0, 0.0, 15191.307692307691, 3519, 18564, 16607.5, 18070.5, 18417.0, 18564.0, 0.20469056297777535, 4.189160281567615, 0.6372592917706521], "isController": false}, {"data": ["TG4 - POST /checkout-1", 20, 0, 0.0, 8558.650000000001, 7806, 8994, 8608.5, 8959.3, 8992.4, 8994.0, 0.2772194885300437, 5.0005089576547235, 0.44236000415829235], "isController": false}, {"data": ["TG4 - POST /checkout-0", 20, 0, 0.0, 8459.599999999999, 7523, 9016, 8562.5, 8939.6, 9012.25, 9016.0, 0.28046950595296527, 0.6726885806840651, 0.491917219425318], "isController": false}, {"data": ["TG2 - POST /login (Admin)", 300, 0, 0.0, 15298.136666666669, 1107, 18639, 16881.5, 18009.9, 18277.5, 18595.77, 2.3032983231988204, 47.860919649437996, 8.207749591164548], "isController": false}, {"data": ["TG4 - GET /katalog-0", 26, 0, 0.0, 7558.423076923077, 1531, 9493, 8507.0, 9244.5, 9414.6, 9493.0, 0.2121721532209365, 0.5150976297922345, 0.3157718374108469], "isController": false}, {"data": ["TG4 - POST /keranjang/tambah/{product}-0", 22, 0, 0.0, 8307.09090909091, 4461, 9707, 8665.5, 9169.3, 9631.249999999998, 9707.0, 0.1921649124339433, 0.46089553216578594, 0.3424814113202603], "isController": false}, {"data": ["TG2 - GET /login", 318, 0, 0.0, 6947.814465408808, 446, 9668, 8388.5, 8975.0, 9232.0, 9479.29, 2.5214281749776006, 45.20595689884157, 0.293017532053061], "isController": false}, {"data": ["TG3 - GET /reports (Laporan Bulanan)-1", 98, 0, 0.0, 8053.714285714286, 1798, 9554, 8636.5, 9156.2, 9324.3, 9554.0, 0.7739999210204163, 13.984152869920626, 1.2970545551474943], "isController": false}, {"data": ["TG4 - GET /katalog-1", 26, 0, 0.0, 7632.576923076923, 1987, 9901, 8248.0, 9496.6, 9796.699999999999, 9901.0, 0.20718947477468144, 3.7373015513311922, 0.33668289650885735], "isController": false}, {"data": ["TG4 - POST /keranjang/tambah/{product}-1", 22, 0, 0.0, 8220.272727272728, 4154, 9425, 8478.0, 9187.4, 9399.8, 9425.0, 0.18976641479487974, 3.4230228981213124, 0.30281086110823585], "isController": false}, {"data": ["TG4 - POST /login (Pelanggan)", 34, 0, 0.0, 13849.176470588234, 1310, 18572, 15937.5, 18012.0, 18523.25, 18572.0, 0.2614700770567698, 5.439247499692389, 0.9373149522432596], "isController": false}, {"data": ["TG2 - POST /login (Admin)-1", 300, 0, 0.0, 7730.163333333332, 546, 10362, 8529.5, 9297.800000000001, 9539.6, 9773.78, 2.313475997686524, 41.805234239444765, 4.410063620589936], "isController": false}, {"data": ["TG3 - GET /login", 127, 0, 0.0, 6907.141732283465, 486, 9883, 8388.0, 8983.2, 9116.8, 9751.4, 1.0177994694620087, 18.247832480325215, 0.11827943053318267], "isController": false}, {"data": ["TG2 - POST /login (Admin)-0", 300, 0, 0.0, 7567.780000000001, 560, 9969, 8501.0, 9119.5, 9336.25, 9704.67, 2.378932176643644, 6.444490095712371, 3.9424295935197886], "isController": false}, {"data": ["TG1 - POST /login-1", 180, 0, 0.0, 7926.966666666664, 550, 10135, 8552.0, 9303.4, 9485.75, 9755.109999999999, 1.3842001245780113, 25.018042964514493, 2.6656666461599983], "isController": false}, {"data": ["TG4 - GET /login", 39, 0, 0.0, 6148.692307692307, 456, 9297, 7803.0, 9096.0, 9163.0, 9297.0, 0.3071543332388243, 5.506881253839429, 0.035694693022871184], "isController": false}, {"data": ["TG1 - POST /login-0", 180, 0, 0.0, 7693.938888888891, 494, 9994, 8552.0, 9219.3, 9378.8, 9651.369999999999, 1.4202191871612184, 3.875090243094184, 2.356098325028996], "isController": false}]}, function(index, item){
        switch(index){
            // Errors pct
            case 3:
                item = item.toFixed(2) + '%';
                break;
            // Mean
            case 4:
            // Mean
            case 7:
            // Median
            case 8:
            // Percentile 1
            case 9:
            // Percentile 2
            case 10:
            // Percentile 3
            case 11:
            // Throughput
            case 12:
            // Kbytes/s
            case 13:
            // Sent Kbytes/s
                item = item.toFixed(2);
                break;
        }
        return item;
    }, [[0, 0]], 0, summaryTableHeader);

    // Create error table
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": []}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 3859, 0, "", "", "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
