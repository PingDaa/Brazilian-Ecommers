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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.2630824372759857, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.0392156862745098, 500, 1500, "POST Checkout"], "isController": false}, {"data": [0.24509803921568626, 500, 1500, "POST Checkout-0"], "isController": false}, {"data": [0.3235294117647059, 500, 1500, "POST Checkout-1"], "isController": false}, {"data": [0.42, 500, 1500, "GET Login"], "isController": false}, {"data": [0.4, 500, 1500, "GET Katalog"], "isController": false}, {"data": [0.26, 500, 1500, "POST Login-0"], "isController": false}, {"data": [0.3, 500, 1500, "POST Login-1"], "isController": false}, {"data": [0.3333333333333333, 500, 1500, "POST Tambah Keranjang-1"], "isController": false}, {"data": [0.2742616033755274, 500, 1500, "GET Order Items"], "isController": false}, {"data": [0.4, 500, 1500, "POST Login-2"], "isController": false}, {"data": [0.4074074074074074, 500, 1500, "POST Tambah Keranjang-0"], "isController": false}, {"data": [0.0, 500, 1500, "Checkout"], "isController": true}, {"data": [0.0, 500, 1500, "POST Login"], "isController": false}, {"data": [0.22377622377622378, 500, 1500, "GET Report"], "isController": false}, {"data": [0.05555555555555555, 500, 1500, "POST Tambah Keranjang"], "isController": false}, {"data": [0.2880658436213992, 500, 1500, "Cari Order Items"], "isController": true}, {"data": [0.23648648648648649, 500, 1500, "Laporan Bulanan"], "isController": true}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 1666, 0, 0.0, 1943.3037214885976, 0, 40128, 1461.0, 2740.8999999999996, 3612.849999999996, 15918.079999999987, 13.921385119326159, 283.9057453654573, 13.287450215484826], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["POST Checkout", 51, 0, 0.0, 2883.3529411764703, 1380, 4990, 2958.0, 4169.6, 4386.0, 4990.0, 0.4932778798723281, 15.29713040429442, 0.9041822075394139], "isController": false}, {"data": ["POST Checkout-0", 51, 0, 0.0, 1534.9803921568625, 541, 3484, 1516.0, 2262.4000000000005, 2755.3999999999996, 3484.0, 0.4965968509917331, 0.7977842104110069, 0.49271718809336024], "isController": false}, {"data": ["POST Checkout-1", 51, 0, 0.0, 1347.9019607843134, 619, 2326, 1344.0, 2136.2000000000007, 2220.7999999999997, 2326.0, 0.497216562186193, 14.620493822571682, 0.4180697851975705], "isController": false}, {"data": ["GET Login", 50, 0, 0.0, 1046.9399999999996, 587, 2643, 798.5, 1911.2, 2237.4999999999986, 2643.0, 1.5636238546455266, 26.914486388654346, 0.18934507614848173], "isController": false}, {"data": ["GET Katalog", 5, 0, 0.0, 1118.0, 605, 1771, 1218.0, 1771.0, 1771.0, 1771.0, 0.17271753773878198, 4.880113788472832, 0.14438106670351306], "isController": false}, {"data": ["POST Login-0", 50, 0, 0.0, 1847.9799999999998, 1051, 3731, 1443.0, 3554.8, 3639.0, 3731.0, 1.4376078205865441, 2.2883796362852213, 1.4492883841288096], "isController": false}, {"data": ["POST Login-1", 50, 0, 0.0, 2459.6600000000003, 680, 9930, 1219.5, 8178.7, 9451.199999999999, 9930.0, 1.3195745691589031, 22.69346097193265, 1.1056591604866592], "isController": false}, {"data": ["POST Tambah Keranjang-1", 54, 0, 0.0, 1281.351851851852, 498, 2906, 1180.0, 1956.0, 2149.5, 2906.0, 0.5070993914807302, 14.396125839883368, 0.44371196754563896], "isController": false}, {"data": ["GET Order Items", 948, 0, 0.0, 1497.789029535863, 452, 4161, 1443.0, 2323.1, 2512.2999999999997, 3330.99, 8.318562327793474, 170.60493403228708, 7.400595977167828], "isController": false}, {"data": ["POST Login-2", 5, 0, 0.0, 1063.6, 624, 1948, 675.0, 1948.0, 1948.0, 1948.0, 0.1717150903221375, 4.8517897541898485, 0.14354308331616183], "isController": false}, {"data": ["POST Tambah Keranjang-0", 54, 0, 0.0, 1202.0740740740741, 538, 2003, 1155.0, 1833.0, 1951.25, 2003.0, 0.5075808134452517, 0.8030270674518503, 0.5323650328517582], "isController": false}, {"data": ["Checkout", 54, 0, 0.0, 5448.277777777777, 2448, 9118, 5356.5, 7812.5, 8763.75, 9118.0, 0.49073064340239914, 29.080485292280077, 1.793621566589422], "isController": true}, {"data": ["POST Login", 50, 0, 0.0, 4414.78, 1835, 12885, 3040.5, 11361.3, 12321.399999999998, 12885.0, 1.2838288912853695, 27.749760886868998, 2.477288264520105], "isController": false}, {"data": ["GET Report", 143, 0, 0.0, 4687.937062937064, 553, 40128, 1636.0, 17184.199999999997, 29405.79999999999, 39599.560000000005, 1.3020003459861058, 39.84991358883193, 1.1061917002030393], "isController": false}, {"data": ["POST Tambah Keranjang", 54, 0, 0.0, 2483.8148148148152, 1050, 4363, 2359.0, 3401.5, 3908.5, 4363.0, 0.5043665063279317, 15.116483342478869, 0.9703144701816654], "isController": false}, {"data": ["Cari Order Items", 972, 0, 0.0, 1486.2633744855953, 0, 4561, 1433.0, 2336.7, 2636.4499999999994, 3854.2999999999984, 8.44299674267101, 168.88147224484257, 7.325834690553746], "isController": true}, {"data": ["Laporan Bulanan", 148, 0, 0.0, 4605.155405405408, 0, 40128, 1695.0, 17070.699999999997, 29244.29999999999, 39539.50999999999, 1.317792875014469, 38.97066004839327, 1.081784546429939], "isController": true}]}, function(index, item){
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
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 1666, 0, "", "", "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
