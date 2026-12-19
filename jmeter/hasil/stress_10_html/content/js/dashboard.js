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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.3003194888178914, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.4722222222222222, 500, 1500, "POST Checkout"], "isController": false}, {"data": [0.5833333333333334, 500, 1500, "POST Checkout-0"], "isController": false}, {"data": [0.6111111111111112, 500, 1500, "POST Checkout-1"], "isController": false}, {"data": [0.55, 500, 1500, "GET Login"], "isController": false}, {"data": [0.5, 500, 1500, "GET Katalog"], "isController": false}, {"data": [0.5, 500, 1500, "POST Login-0"], "isController": false}, {"data": [0.3, 500, 1500, "POST Login-1"], "isController": false}, {"data": [0.631578947368421, 500, 1500, "POST Tambah Keranjang-1"], "isController": false}, {"data": [0.5, 500, 1500, "POST Login-2"], "isController": false}, {"data": [0.6052631578947368, 500, 1500, "POST Tambah Keranjang-0"], "isController": false}, {"data": [0.0, 500, 1500, "GET Order Items"], "isController": false}, {"data": [0.02631578947368421, 500, 1500, "Checkout"], "isController": true}, {"data": [0.0, 500, 1500, "POST Login"], "isController": false}, {"data": [0.26, 500, 1500, "GET Report"], "isController": false}, {"data": [0.5, 500, 1500, "POST Tambah Keranjang"], "isController": false}, {"data": [0.3148148148148148, 500, 1500, "Laporan Bulanan"], "isController": true}, {"data": [0.022222222222222223, 500, 1500, "Cari Order Items"], "isController": true}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 232, 0, 0.0, 4638.435344827586, 0, 25717, 966.0, 18339.9, 20718.6, 22186.06999999999, 1.8056020359719511, 36.60695328247943, 1.9252772854096458], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["POST Checkout", 18, 0, 0.0, 1239.4999999999998, 688, 1644, 1283.5, 1472.1000000000004, 1644.0, 1644.0, 0.1776619684946109, 5.495829184802992, 0.32565577623475067], "isController": false}, {"data": ["POST Checkout-0", 18, 0, 0.0, 626.888888888889, 353, 865, 658.0, 726.4000000000002, 865.0, 865.0, 0.1787434336613606, 0.2871512485973605, 0.17734700058588124], "isController": false}, {"data": ["POST Checkout-1", 18, 0, 0.0, 611.9999999999999, 323, 972, 628.0, 767.7000000000003, 972.0, 972.0, 0.17884821747943244, 5.245205253169588, 0.15037921411112434], "isController": false}, {"data": ["GET Login", 10, 0, 0.0, 599.6, 493, 788, 594.5, 771.7, 788.0, 788.0, 0.3943217665615142, 6.7874174388801265, 0.04774990141955836], "isController": false}, {"data": ["GET Katalog", 1, 0, 0.0, 656.0, 656, 656, 656.0, 656.0, 656.0, 656.0, 1.524390243902439, 43.0714677019817, 1.274294969512195], "isController": false}, {"data": ["POST Login-0", 10, 0, 0.0, 1014.9, 953, 1058, 1020.0, 1057.1, 1058.0, 1058.0, 0.3975510853144629, 0.6328205752564204, 0.4007345998648326], "isController": false}, {"data": ["POST Login-1", 10, 0, 0.0, 1413.8, 546, 2574, 967.0, 2555.9, 2574.0, 2574.0, 0.39260335283263315, 6.752854349063641, 0.32895866868203055], "isController": false}, {"data": ["POST Tambah Keranjang-1", 19, 0, 0.0, 530.0526315789475, 288, 629, 587.0, 626.0, 629.0, 629.0, 0.17849929070018694, 5.067440364209014, 0.1561868793626636], "isController": false}, {"data": ["POST Login-2", 1, 0, 0.0, 675.0, 675, 675, 675.0, 675.0, 675.0, 675.0, 1.4814814814814814, 41.859085648148145, 1.2384259259259258], "isController": false}, {"data": ["POST Tambah Keranjang-0", 19, 0, 0.0, 506.10526315789474, 285, 704, 535.0, 613.0, 704.0, 704.0, 0.17859828545645964, 0.2825480687885396, 0.1873189048635133], "isController": false}, {"data": ["GET Order Items", 44, 0, 0.0, 15144.181818181818, 6051, 21569, 17353.5, 21316.0, 21373.25, 21569.0, 0.3609190310964556, 7.43290859981872, 0.32109105207897565], "isController": false}, {"data": ["Checkout", 19, 0, 0.0, 2278.5263157894738, 1295, 2753, 2449.0, 2733.0, 2753.0, 2753.0, 0.1734225394536277, 10.280009658038136, 0.6347892459770534], "isController": true}, {"data": ["POST Login", 10, 0, 0.0, 2497.3, 1656, 3618, 2110.0, 3596.9, 3618.0, 3618.0, 0.3784008778900367, 8.180073587145722, 0.7301215376319673], "isController": false}, {"data": ["GET Report", 25, 0, 0.0, 6473.240000000002, 558, 25717, 588.0, 17693.000000000007, 24006.399999999994, 25717.0, 0.22907408255829934, 6.961946141819764, 0.1946234881110551], "isController": false}, {"data": ["POST Tambah Keranjang", 19, 0, 0.0, 1036.7368421052631, 573, 1321, 1123.0, 1243.0, 1321.0, 1321.0, 0.17760827093674342, 5.323126919220954, 0.34168778686072704], "isController": false}, {"data": ["Laporan Bulanan", 27, 0, 0.0, 5993.740740740742, 0, 25717, 582.0, 16918.999999999996, 23436.19999999999, 25717.0, 0.24419803556246947, 6.871841182528987, 0.19210457441709025], "isController": true}, {"data": ["Cari Order Items", 45, 0, 0.0, 15083.844444444443, 0, 22490, 17292.0, 21362.4, 21513.5, 22490.0, 0.36231592338225943, 7.295861710553861, 0.31517082189354356], "isController": true}]}, function(index, item){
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
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 232, 0, "", "", "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
