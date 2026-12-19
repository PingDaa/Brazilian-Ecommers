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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.14114285714285715, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.0, 500, 1500, "POST Checkout"], "isController": false}, {"data": [0.16666666666666666, 500, 1500, "POST Checkout-0"], "isController": false}, {"data": [0.2222222222222222, 500, 1500, "POST Checkout-1"], "isController": false}, {"data": [0.36, 500, 1500, "GET Login"], "isController": false}, {"data": [0.3, 500, 1500, "GET Katalog"], "isController": false}, {"data": [0.21, 500, 1500, "POST Login-0"], "isController": false}, {"data": [0.27, 500, 1500, "POST Login-1"], "isController": false}, {"data": [0.21739130434782608, 500, 1500, "POST Tambah Keranjang-1"], "isController": false}, {"data": [0.4, 500, 1500, "POST Login-2"], "isController": false}, {"data": [0.29347826086956524, 500, 1500, "POST Tambah Keranjang-0"], "isController": false}, {"data": [0.0, 500, 1500, "GET Order Items"], "isController": false}, {"data": [0.041666666666666664, 500, 1500, "Checkout"], "isController": true}, {"data": [0.0, 500, 1500, "POST Login"], "isController": false}, {"data": [0.15656565656565657, 500, 1500, "GET Report"], "isController": false}, {"data": [0.010869565217391304, 500, 1500, "POST Tambah Keranjang"], "isController": false}, {"data": [0.18446601941747573, 500, 1500, "Laporan Bulanan"], "isController": true}, {"data": [0.0, 500, 1500, "Cari Order Items"], "isController": true}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 703, 0, 0.0, 10769.192034139402, 0, 81904, 1994.0, 54950.8, 62240.599999999984, 72986.40000000002, 4.956847924187726, 101.07442532205408, 5.204142215880245], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["POST Checkout", 45, 0, 0.0, 3367.5777777777785, 1583, 5278, 3284.0, 4906.799999999999, 5196.099999999999, 5278.0, 0.420623644657145, 13.430947472285576, 0.7710064267787707], "isController": false}, {"data": ["POST Checkout-0", 45, 0, 0.0, 1726.1555555555556, 773, 2684, 1740.0, 2477.7999999999997, 2629.3999999999996, 2684.0, 0.4265524138127151, 0.6852331257049964, 0.4232199730798032], "isController": false}, {"data": ["POST Checkout-1", 45, 0, 0.0, 1641.0000000000002, 758, 3051, 1552.0, 2373.2, 2605.7999999999993, 3051.0, 0.42479680552802246, 12.881787972704444, 0.35717778277307355], "isController": false}, {"data": ["GET Login", 50, 0, 0.0, 1172.16, 500, 2314, 1050.0, 1988.8, 2130.2999999999993, 2314.0, 1.6028723472462654, 27.590066398986984, 0.19409782329935243], "isController": false}, {"data": ["GET Katalog", 5, 0, 0.0, 1610.6, 898, 3239, 1103.0, 3239.0, 3239.0, 3239.0, 0.16273393002441008, 4.598028122457282, 0.13603539462978032], "isController": false}, {"data": ["POST Login-0", 50, 0, 0.0, 2044.64, 990, 5027, 1868.0, 3144.6, 4675.15, 5027.0, 1.392796456725814, 2.2170490473272237, 1.4036232729323936], "isController": false}, {"data": ["POST Login-1", 50, 0, 0.0, 2344.3, 613, 9819, 1360.0, 6460.299999999999, 8111.849999999993, 9819.0, 1.1432752549503817, 19.670586671697077, 0.9579396179174098], "isController": false}, {"data": ["POST Tambah Keranjang-1", 46, 0, 0.0, 1602.282608695652, 678, 2505, 1544.0, 2294.8, 2394.0, 2505.0, 0.43029259896729777, 12.215627236235314, 0.37650602409638556], "isController": false}, {"data": ["POST Login-2", 5, 0, 0.0, 1202.2, 591, 1875, 1114.0, 1875.0, 1875.0, 1875.0, 0.17832305003744786, 5.038496881575663, 0.14906692464067905], "isController": false}, {"data": ["POST Tambah Keranjang-0", 46, 0, 0.0, 1501.9347826086955, 620, 2655, 1441.5, 2181.3000000000006, 2296.2, 2655.0, 0.4324161723648464, 0.6841234377790729, 0.4535302432810987], "isController": false}, {"data": ["GET Order Items", 71, 0, 0.0, 52971.92957746478, 25573, 81904, 58733.0, 71635.19999999998, 73429.59999999999, 81904.0, 0.5269759743488878, 10.836429104567621, 0.46882335217952814], "isController": false}, {"data": ["Checkout", 48, 0, 0.0, 6300.333333333332, 0, 11262, 6178.0, 9096.0, 9779.6, 11262.0, 0.43320517680186277, 25.41084335684374, 1.5431259843008247], "isController": true}, {"data": ["POST Login", 50, 0, 0.0, 4509.959999999999, 1718, 14049, 3437.0, 8979.999999999998, 10963.999999999989, 14049.0, 1.1166696444523851, 24.14547291657361, 2.154343635541361], "isController": false}, {"data": ["GET Report", 99, 0, 0.0, 7943.141414141415, 754, 76534, 1624.0, 35093.0, 52903.0, 76534.0, 0.763930150548255, 23.335399999903547, 0.6490422177509588], "isController": false}, {"data": ["POST Tambah Keranjang", 46, 0, 0.0, 3104.8478260869574, 1298, 5162, 3026.5, 4368.900000000001, 4601.85, 5162.0, 0.42725119583894483, 12.805236439418566, 0.8219578669948451], "isController": false}, {"data": ["Laporan Bulanan", 103, 0, 0.0, 7760.970873786408, 0, 76534, 1622.0, 33965.40000000002, 51194.799999999974, 76098.15999999993, 0.7797005344355119, 22.892193094635207, 0.6367150241858563], "isController": true}, {"data": ["Cari Order Items", 71, 0, 0.0, 54015.74647887324, 27260, 81904, 60611.0, 72059.0, 73429.59999999999, 81904.0, 0.5195109280221267, 10.682922210098267, 0.46218208537906], "isController": true}]}, function(index, item){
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
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 703, 0, "", "", "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
