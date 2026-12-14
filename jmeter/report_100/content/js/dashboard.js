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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.03600654664484452, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.02, 500, 1500, "TG4 - POST /keranjang/tambah/{product}"], "isController": false}, {"data": [0.00992063492063492, 500, 1500, "TG2 - GET /order-items (Filter + Paginasi)"], "isController": false}, {"data": [0.023809523809523808, 500, 1500, "TG2 - GET /order-items (Filter + Paginasi)-1"], "isController": false}, {"data": [0.011695906432748537, 500, 1500, "TG1 - POST /login"], "isController": false}, {"data": [0.0, 500, 1500, "TG4 - GET /checkout"], "isController": false}, {"data": [0.009900990099009901, 500, 1500, "TG3 - GET /reports (Laporan Bulanan)"], "isController": false}, {"data": [0.031746031746031744, 500, 1500, "TG2 - GET /order-items (Filter + Paginasi)-0"], "isController": false}, {"data": [0.11666666666666667, 500, 1500, "TG4 - POST /login (Pelanggan)-0"], "isController": false}, {"data": [0.0, 500, 1500, "TG4 - POST /checkout"], "isController": false}, {"data": [0.023148148148148147, 500, 1500, "TG3 - POST /login (Admin)"], "isController": false}, {"data": [0.1, 500, 1500, "TG4 - POST /login (Pelanggan)-1"], "isController": false}, {"data": [0.05142857142857143, 500, 1500, "TG1 - GET /login"], "isController": false}, {"data": [0.032407407407407406, 500, 1500, "TG3 - POST /login (Admin)-1"], "isController": false}, {"data": [0.037037037037037035, 500, 1500, "TG3 - POST /login (Admin)-0"], "isController": false}, {"data": [0.021739130434782608, 500, 1500, "TG4 - GET /checkout-1"], "isController": false}, {"data": [0.0, 500, 1500, "TG4 - GET /checkout-0"], "isController": false}, {"data": [0.02, 500, 1500, "TG4 - GET /katalog"], "isController": false}, {"data": [0.024752475247524754, 500, 1500, "TG3 - GET /reports (Laporan Bulanan)-0"], "isController": false}, {"data": [0.0, 500, 1500, "TG4 - POST /checkout-1"], "isController": false}, {"data": [0.0, 500, 1500, "TG4 - POST /checkout-0"], "isController": false}, {"data": [0.022388059701492536, 500, 1500, "TG2 - POST /login (Admin)"], "isController": false}, {"data": [0.04, 500, 1500, "TG4 - GET /katalog-0"], "isController": false}, {"data": [0.04, 500, 1500, "TG4 - POST /keranjang/tambah/{product}-0"], "isController": false}, {"data": [0.0683453237410072, 500, 1500, "TG2 - GET /login"], "isController": false}, {"data": [0.06, 500, 1500, "TG4 - GET /katalog-1"], "isController": false}, {"data": [0.034653465346534656, 500, 1500, "TG3 - GET /reports (Laporan Bulanan)-1"], "isController": false}, {"data": [0.04, 500, 1500, "TG4 - POST /keranjang/tambah/{product}-1"], "isController": false}, {"data": [0.05, 500, 1500, "TG4 - POST /login (Pelanggan)"], "isController": false}, {"data": [0.048507462686567165, 500, 1500, "TG2 - POST /login (Admin)-1"], "isController": false}, {"data": [0.07207207207207207, 500, 1500, "TG3 - GET /login"], "isController": false}, {"data": [0.04664179104477612, 500, 1500, "TG2 - POST /login (Admin)-0"], "isController": false}, {"data": [0.038011695906432746, 500, 1500, "TG1 - POST /login-1"], "isController": false}, {"data": [0.11666666666666667, 500, 1500, "TG4 - GET /login"], "isController": false}, {"data": [0.029239766081871343, 500, 1500, "TG1 - POST /login-0"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 3666, 0, 0.0, 4597.566284779047, 288, 9572, 4014.0, 7918.3, 8182.0, 8730.129999999996, 29.60199607567646, 428.5208104969598, 57.45477010206471], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["TG4 - POST /keranjang/tambah/{product}", 25, 0, 0.0, 7037.4, 1139, 8804, 7546.0, 8284.000000000002, 8774.9, 8804.0, 0.21190211817357327, 4.330542604510125, 0.7157904558226464], "isController": false}, {"data": ["TG2 - GET /order-items (Filter + Paginasi)", 252, 0, 0.0, 7291.789682539683, 617, 9572, 7717.0, 8322.1, 8619.5, 9098.58, 2.0912168890659233, 43.300851268422626, 6.929660076117805], "isController": false}, {"data": ["TG2 - GET /order-items (Filter + Paginasi)-1", 252, 0, 0.0, 3651.793650793651, 293, 5203, 3847.0, 4343.7, 4602.6, 5004.51, 2.0997200373283564, 38.04307212163378, 3.748328347886948], "isController": false}, {"data": ["TG1 - POST /login", 171, 0, 0.0, 7336.017543859649, 819, 9383, 7777.0, 8471.8, 8692.6, 9333.32, 1.4133049019364756, 29.400323972771155, 5.06636037312076], "isController": false}, {"data": ["TG4 - GET /checkout", 23, 0, 0.0, 7177.739130434782, 4417, 8863, 7517.0, 8550.800000000001, 8824.4, 8863.0, 0.19899808788793813, 4.072659109245625, 0.6414967657403162], "isController": false}, {"data": ["TG3 - GET /reports (Laporan Bulanan)", 101, 0, 0.0, 7319.089108910891, 640, 9033, 7781.0, 8344.8, 8648.0, 9027.920000000002, 0.8438607044983624, 17.337876330020553, 2.681565168396163], "isController": false}, {"data": ["TG2 - GET /order-items (Filter + Paginasi)-0", 252, 0, 0.0, 3639.746031746031, 306, 4996, 3804.5, 4374.1, 4575.049999999999, 4940.72, 2.1363355064047678, 5.528602628879526, 3.2654768420595293], "isController": false}, {"data": ["TG4 - POST /login (Pelanggan)-0", 30, 0, 0.0, 3308.1666666666665, 288, 4445, 3827.5, 4311.2, 4394.4, 4445.0, 0.2576257213520198, 0.7029358061108821, 0.4273802738132042], "isController": false}, {"data": ["TG4 - POST /checkout", 21, 0, 0.0, 7798.238095238095, 6976, 8237, 7758.0, 8216.0, 8235.4, 8237.0, 0.19774011299435026, 4.041120453742938, 0.662352136299435], "isController": false}, {"data": ["TG3 - POST /login (Admin)", 108, 0, 0.0, 7176.703703703703, 1047, 9193, 7671.5, 8488.9, 8747.949999999999, 9178.689999999999, 0.8850355243425743, 18.390415905235642, 3.153803347974662], "isController": false}, {"data": ["TG4 - POST /login (Pelanggan)-1", 30, 0, 0.0, 3357.3666666666672, 328, 4649, 3798.5, 4348.2, 4497.75, 4649.0, 0.2492770964203809, 4.50542385415628, 0.48005315834081164], "isController": false}, {"data": ["TG1 - GET /login", 175, 0, 0.0, 3506.6171428571433, 336, 5133, 3798.0, 4365.8, 4512.2, 5047.120000000001, 1.4412307286862565, 25.839409128858378, 0.167486774134438], "isController": false}, {"data": ["TG3 - POST /login (Admin)-1", 108, 0, 0.0, 3656.953703703704, 461, 5183, 3916.5, 4480.400000000001, 4556.25, 5161.219999999999, 0.8893060942170401, 16.070039030656357, 1.6952397421012326], "isController": false}, {"data": ["TG3 - POST /login (Admin)-0", 108, 0, 0.0, 3519.472222222221, 452, 4572, 3785.5, 4291.400000000001, 4515.55, 4569.57, 0.9057743112341176, 2.4537284564096113, 1.5010732482073217], "isController": false}, {"data": ["TG4 - GET /checkout-1", 23, 0, 0.0, 3399.1304347826085, 514, 4316, 3594.0, 4167.4, 4289.4, 4316.0, 0.20191024650607486, 3.6420743781383873, 0.32810415057237163], "isController": false}, {"data": ["TG4 - GET /checkout-0", 23, 0, 0.0, 3778.3043478260865, 1666, 4972, 3877.0, 4666.8, 4925.199999999999, 4972.0, 0.19988875756100954, 0.48527680790690403, 0.31954872668688733], "isController": false}, {"data": ["TG4 - GET /katalog", 25, 0, 0.0, 7045.760000000002, 1314, 8267, 7880.0, 8154.8, 8237.3, 8267.0, 0.22004136777714212, 4.503327094243718, 0.6850506645249307], "isController": false}, {"data": ["TG3 - GET /reports (Laporan Bulanan)-0", 101, 0, 0.0, 3735.5247524752476, 319, 4883, 3948.0, 4529.6, 4614.7, 4880.9800000000005, 0.8488179579625007, 2.103808571590651, 1.2748847845178966], "isController": false}, {"data": ["TG4 - POST /checkout-1", 21, 0, 0.0, 3898.142857142857, 2985, 4548, 3905.0, 4420.2, 4541.8, 4548.0, 0.20491203419103654, 3.6962208823658558, 0.32697877330874386], "isController": false}, {"data": ["TG4 - POST /checkout-0", 21, 0, 0.0, 3899.8571428571427, 2686, 4313, 3991.0, 4291.6, 4311.3, 4313.0, 0.20579761274769212, 0.49359271182454284, 0.3609497192332569], "isController": false}, {"data": ["TG2 - POST /login (Admin)", 268, 0, 0.0, 7161.552238805968, 684, 9257, 7671.0, 8318.699999999999, 8637.449999999999, 9138.37, 2.1935029751430277, 45.57944951669272, 7.8164964416961995], "isController": false}, {"data": ["TG4 - GET /katalog-0", 25, 0, 0.0, 3501.32, 655, 4502, 3833.0, 4255.2, 4436.599999999999, 4502.0, 0.22782987487583273, 0.5531104188880079, 0.3390749309675479], "isController": false}, {"data": ["TG4 - POST /keranjang/tambah/{product}-0", 25, 0, 0.0, 3539.8, 469, 4579, 3787.0, 4419.0, 4549.0, 4579.0, 0.21432735502897704, 0.5140507655773121, 0.38197990520301084], "isController": false}, {"data": ["TG2 - GET /login", 278, 0, 0.0, 3433.1870503597115, 310, 5030, 3761.5, 4391.5, 4566.25, 4873.509999999999, 2.271965740718039, 40.7334170252368, 0.26402726869672527], "isController": false}, {"data": ["TG4 - GET /katalog-1", 25, 0, 0.0, 3544.4799999999996, 442, 4568, 3884.0, 4323.4, 4500.2, 4568.0, 0.2217432567875611, 3.9998239219951572, 0.36033279227978676], "isController": false}, {"data": ["TG3 - GET /reports (Laporan Bulanan)-1", 101, 0, 0.0, 3583.356435643564, 299, 4909, 3788.0, 4350.6, 4545.2, 4905.1, 0.8461229140138061, 15.287226593915456, 1.4179169144996984], "isController": false}, {"data": ["TG4 - POST /keranjang/tambah/{product}-1", 25, 0, 0.0, 3496.8, 669, 4668, 3786.0, 4460.000000000001, 4655.1, 4668.0, 0.21274966172803786, 3.8375966814244014, 0.3394853000621229], "isController": false}, {"data": ["TG4 - POST /login (Pelanggan)", 30, 0, 0.0, 6665.9, 699, 8694, 7591.5, 8358.5, 8527.9, 8694.0, 0.2482991508169042, 5.16523661874493, 0.8900780952558309], "isController": false}, {"data": ["TG2 - POST /login (Admin)-1", 268, 0, 0.0, 3603.5298507462703, 308, 4937, 3869.0, 4491.2, 4605.0, 4842.04, 2.201521349828314, 39.78217876681946, 4.1966500731102245], "isController": false}, {"data": ["TG3 - GET /login", 111, 0, 0.0, 3429.0090090090084, 363, 4873, 3776.0, 4255.8, 4514.999999999999, 4848.879999999999, 0.9166811188464683, 16.434910801662415, 0.106528372209697], "isController": false}, {"data": ["TG2 - POST /login (Admin)-0", 268, 0, 0.0, 3557.720149253732, 351, 4732, 3816.5, 4332.0, 4522.099999999999, 4705.13, 2.2188369320439794, 6.010794579580076, 3.67711550163929], "isController": false}, {"data": ["TG1 - POST /login-1", 171, 0, 0.0, 3661.976608187133, 363, 4998, 3910.0, 4493.400000000001, 4631.8, 4901.52, 1.4201832119395053, 25.668418169728504, 2.734962201117875], "isController": false}, {"data": ["TG4 - GET /login", 30, 0, 0.0, 3108.2000000000007, 393, 5035, 3643.0, 4169.0, 4582.9, 5035.0, 0.26642510790216867, 4.77665874607023, 0.03096151156284968], "isController": false}, {"data": ["TG1 - POST /login-0", 171, 0, 0.0, 3673.7777777777783, 373, 4823, 3860.0, 4422.8, 4524.0, 4810.76, 1.4290728576442864, 3.8992476213458356, 2.370803012544084], "isController": false}]}, function(index, item){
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
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 3666, 0, "", "", "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
